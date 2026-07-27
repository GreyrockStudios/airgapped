import uuid
import asyncio
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime
import logging
from enum import Enum

import asyncpg
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
import httpx

logger = logging.getLogger(__name__)

class KBType(Enum):
    USER = "user"
    TEAM = "team"
    GLOBAL = "global"

class PermissionType(Enum):
    READ = "read"
    WRITE = "write"
    ADMIN = "admin"

class KnowledgeBaseManager:
    """Manages knowledge bases, permissions, and access control"""
    
    def __init__(self, vector_store):
        self.vector_store = vector_store
        self.backend_url = "http://backend:8000"  # Backend service URL
        
    async def create_knowledge_base(
        self, 
        kb_type: KBType, 
        owner_id: str, 
        name: str, 
        description: str = "",
        created_by: str = None
    ) -> Dict[str, Any]:
        """Create a new knowledge base"""
        
        try:
            # Validate KB type and owner
            if kb_type == KBType.GLOBAL and owner_id is not None:
                raise ValueError("Global KB cannot have an owner")
            if kb_type in [KBType.USER, KBType.TEAM] and not owner_id:
                raise ValueError(f"{kb_type.value} KB must have an owner")
            
            # For team KBs, validate team exists and user has permission
            if kb_type == KBType.TEAM:
                if not await self._validate_team_access(owner_id, created_by):
                    raise PermissionError("User does not have permission to create KB for this team")
            
            kb_data = await self.vector_store.create_knowledge_base(
                kb_type=kb_type.value,
                owner_id=owner_id,
                name=name,
                description=description
            )
                
            if not kb_data:
                raise Exception("Failed to create knowledge base")
                
            kb_info = kb_data  # kb_data is already a dict from vector_store method
                
            # Auto-grant admin permission to creator for team KBs
            if kb_type == KBType.TEAM and created_by:
                await self.vector_store.grant_kb_permission(
                    kb_info['id'], created_by, PermissionType.ADMIN.value, created_by
                )
                
            logger.info(f"Created {kb_type.value} KB: {name} (ID: {kb_info['id']})")
            return kb_info
                
        except Exception as e:
            logger.error(f"Error creating KB: {e}")
            raise
    
    async def get_user_accessible_kbs(self, user_id: str) -> List[Dict[str, Any]]:
        """Get all knowledge bases accessible to a user"""
        
        try:
            # First, ensure user's personal KB exists
            await self._ensure_user_kb(user_id)
            
            # Get team memberships from backend
            team_permissions = await self._get_user_team_permissions(user_id)
            
            # Grant team KB permissions based on team memberships
            await self._sync_team_permissions(user_id, team_permissions)
            
            kbs = await self.vector_store.get_user_accessible_kbs(user_id)
            return kbs
                
        except Exception as e:
            logger.error(f"Error getting accessible KBs for user {user_id}: {e}")
            return []
    
    async def check_kb_permission(
        self, 
        kb_id: str, 
        user_id: str, 
        required_permission: PermissionType
    ) -> bool:
        """Check if user has specific permission for a knowledge base"""
        
        try:
            permissions_result = await self.vector_store.check_kb_permission(kb_id, user_id)
            user_permissions = [p['permission_type'] for p in permissions_result]
            
            # Check permission hierarchy: admin > write > read
            if required_permission == PermissionType.READ:
                return len(user_permissions) > 0
            elif required_permission == PermissionType.WRITE:
                return 'write' in user_permissions or 'admin' in user_permissions
            elif required_permission == PermissionType.ADMIN:
                return 'admin' in user_permissions
            
            return False
                
        except Exception as e:
            logger.error(f"Error checking KB permission: {e}")
            return False
    
    async def grant_kb_permission(
        self, 
        kb_id: str, 
        user_id: str, 
        permission: PermissionType, 
        granted_by: str
    ) -> bool:
        """Grant permission to a user for a knowledge base"""
        
        try:
            # Check if granter has admin permission
            if not await self.check_kb_permission(kb_id, granted_by, PermissionType.ADMIN):
                raise PermissionError("Only admins can grant permissions")
            
            async with self.vector_store.async_engine.begin() as conn:
                result = await conn.execute(
                    text(self.vector_store.queries['grant_kb_permission']),
                    (kb_id, user_id, permission.value, granted_by)
                )
                
                success = result.fetchone() is not None
                if success:
                    logger.info(f"Granted {permission.value} permission to user {user_id} for KB {kb_id}")
                
                return success
                
        except Exception as e:
            logger.error(f"Error granting KB permission: {e}")
            return False
    
    async def revoke_kb_permission(
        self, 
        kb_id: str, 
        user_id: str, 
        permission: PermissionType, 
        revoked_by: str
    ) -> bool:
        """Revoke permission from a user for a knowledge base"""
        
        try:
            # Check if revoker has admin permission
            if not await self.check_kb_permission(kb_id, revoked_by, PermissionType.ADMIN):
                raise PermissionError("Only admins can revoke permissions")
            
            async with self.vector_store.async_engine.begin() as conn:
                result = await conn.execute(
                    text(self.vector_store.queries['revoke_kb_permission']),
                    (kb_id, user_id, permission.value)
                )
                
                success = result.rowcount > 0
                if success:
                    logger.info(f"Revoked {permission.value} permission from user {user_id} for KB {kb_id}")
                
                return success
                
        except Exception as e:
            logger.error(f"Error revoking KB permission: {e}")
            return False
    
    async def get_kb_info(self, kb_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        """Get knowledge base information if user has access"""
        
        if not await self.check_kb_permission(kb_id, user_id, PermissionType.READ):
            return None
        
        try:
            kb_details = await self.vector_store.get_kb_details(kb_id)
            if not kb_details or not kb_details.get('is_active', True):
                return None
                
            return kb_details
                
        except Exception as e:
            logger.error(f"Error getting KB info: {e}")
            return None
    
    # Private helper methods
    
    async def _ensure_user_kb(self, user_id: str):
        """Ensure user has a personal knowledge base"""
        
        try:
            async with self.vector_store.async_engine.begin() as conn:
                # Check if user KB exists
                result = await conn.execute(
                    text("SELECT id FROM knowledge_bases WHERE kb_type = 'user' AND owner_id = $1"),
                    (user_id,)
                )
                
                if not result.fetchone():
                    # Create user KB
                    await conn.execute(
                        text(self.vector_store.queries['create_kb']),
                        ('user', user_id, f"Personal Knowledge Base", f"Personal documents and notes for user {user_id}")
                    )
                    logger.info(f"Created personal KB for user {user_id}")
                    
        except Exception as e:
            logger.error(f"Error ensuring user KB: {e}")
    
    async def _validate_team_access(self, team_id: str, user_id: str) -> bool:
        """Validate if user has access to create/manage team KB"""
        
        try:
            # Call backend to check team membership and permissions
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.backend_url}/accounts/teams/{team_id}/members/",
                    params={"user_id": user_id}
                )
                
                if response.status_code == 200:
                    members = response.json().get('members', [])
                    user_member = next((m for m in members if m['user']['id'] == int(user_id)), None)
                    
                    if user_member:
                        # Check if user has admin/lead role in team
                        return user_member.get('role') in ['lead', 'admin'] or user_member.get('can_manage_chat', False)
                
                return False
                
        except Exception as e:
            logger.error(f"Error validating team access: {e}")
            return False
    
    async def _get_user_team_permissions(self, user_id: str) -> List[Dict[str, Any]]:
        """Get user's team memberships and permissions from backend"""
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.backend_url}/accounts/users/{user_id}/teams/"
                )
                
                if response.status_code == 200:
                    teams = response.json().get('teams', [])
                    permissions = []
                    
                    for team in teams:
                        team_id = str(team['id'])
                        role = team.get('role', 'member')
                        
                        # Map team roles to KB permissions
                        if role in ['owner', 'admin']:
                            perm_type = PermissionType.ADMIN
                        elif role in ['lead', 'coordinator']:
                            perm_type = PermissionType.WRITE
                        else:
                            perm_type = PermissionType.READ
                        
                        permissions.append({
                            'team_id': team_id,
                            'permission': perm_type,
                            'role': role
                        })
                    
                    return permissions
                
                return []
                
        except Exception as e:
            logger.error(f"Error getting team permissions: {e}")
            return []
    
    async def _sync_team_permissions(self, user_id: str, team_permissions: List[Dict[str, Any]]):
        """Sync team KB permissions based on team memberships"""
        
        try:
            async with self.vector_store.async_engine.begin() as conn:
                for team_perm in team_permissions:
                    team_id = team_perm['team_id']
                    permission = team_perm['permission']
                    
                    # Ensure team KB exists
                    kb_result = await conn.execute(
                        text("SELECT id FROM knowledge_bases WHERE kb_type = 'team' AND owner_id = $1"),
                        (team_id,)
                    )
                    
                    kb_row = kb_result.fetchone()
                    if not kb_row:
                        # Create team KB
                        await conn.execute(
                            text(self.vector_store.queries['create_kb']),
                            ('team', team_id, f"Team {team_id} Knowledge Base", f"Shared knowledge for team {team_id}")
                        )
                        
                        # Get the newly created KB ID
                        kb_result = await conn.execute(
                            text("SELECT id FROM knowledge_bases WHERE kb_type = 'team' AND owner_id = $1"),
                            (team_id,)
                        )
                        kb_row = kb_result.fetchone()
                    
                    if kb_row:
                        kb_id = str(kb_row.id)
                        
                        # Grant permission
                        await self._grant_permission(conn, kb_id, user_id, permission, "system")
                        
        except Exception as e:
            logger.error(f"Error syncing team permissions: {e}")
    
    async def _grant_permission(self, conn, kb_id: str, user_id: str, permission: PermissionType, granted_by: str):
        """Internal method to grant permission within a transaction"""
        
        await conn.execute(
            text(self.vector_store.queries['grant_kb_permission']),
            (kb_id, user_id, permission.value, granted_by)
        )
    
    async def _get_user_kb_permissions(self, user_id: str, kb_id: str) -> List[str]:
        """Get user's permissions for a specific KB"""
        
        try:
            async with self.vector_store.async_engine.begin() as conn:
                result = await conn.execute(
                    text(self.vector_store.queries['check_kb_permission']),
                    (kb_id, user_id)
                )
                
                return [row.permission_type for row in result.fetchall()]
                
        except Exception as e:
            logger.error(f"Error getting user KB permissions: {e}")
            return []
