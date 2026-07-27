"""
ModuleRegistry — central registration point for pluggable modules.

Every module that wants to extend AirGapped calls one or more
``register_*`` methods on the singleton ``registry`` instance during
Django's ``AppConfig.ready()`` phase (or from ``apps.py``).

The registry keeps lightweight metadata dicts; the actual hook
invocation happens at request-time via ``call_hook()``.
"""

from __future__ import annotations

import logging
from collections import defaultdict
from dataclasses import dataclass, field
from typing import Any, Callable, Dict, List, Optional

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Data classes for registered items
# ---------------------------------------------------------------------------

@dataclass
class AdminSection:
    module_id: str
    label: str
    icon: str
    path: str
    component: str  # React component name
    order: int = 0
    permission: str = ""


@dataclass
class KnowledgeCategoryDef:
    module_id: str
    slug: str
    name: str
    description: str = ""
    parent_slug: str = ""
    icon: str = ""
    color: str = "#3B82F6"


@dataclass
class AgentTool:
    module_id: str
    name: str
    description: str
    handler: Callable
    parameters_schema: Dict[str, Any] = field(default_factory=dict)
    permission: str = ""


@dataclass
class ComplianceRule:
    module_id: str
    rule_id: str
    name: str
    description: str
    severity: str = "warning"  # warning | critical
    check_handler: Optional[Callable] = None
    remediation: str = ""


@dataclass
class ChatCommand:
    module_id: str
    command: str  # e.g. "/translate"
    description: str
    handler: Callable
    requires_auth: bool = True


@dataclass
class DashboardWidget:
    module_id: str
    widget_id: str
    label: str
    component: str  # React component name
    api_endpoint: str
    order: int = 0
    refresh_interval: int = 0  # seconds, 0 = no auto-refresh
    permission: str = ""


@dataclass
class TranslationGlossary:
    module_id: str
    source_lang: str
    target_lang: str
    glossary: Dict[str, str]  # term → translation


@dataclass
class MCPEndpoint:
    module_id: str
    endpoint_id: str
    name: str
    description: str
    path: str
    methods: List[str] = field(default_factory=lambda: ["POST"])
    handler: Optional[Callable] = None
    schema: Dict[str, Any] = field(default_factory=dict)


@dataclass
class DocumentTemplate:
    module_id: str
    template_id: str
    name: str
    description: str = ""
    file_extension: str = "docx"
    generator: Optional[Callable] = None  # async callable(data) -> bytes


@dataclass
class RBACPolicyDef:
    module_id: str
    policy_name: str
    effect: str  # "allow" | "deny"
    action: str  # view, edit, delete, publish, manage
    resource: str
    conditions: Dict[str, Any] = field(default_factory=dict)
    priority: int = 0


# ---------------------------------------------------------------------------
# ModuleRegistry singleton
# ---------------------------------------------------------------------------

class ModuleRegistry:
    """
    Central registry for all pluggable modules.

    Usage::

        from apps.modules.registry import registry

        registry.register_admin_section(
            module_id="finance",
            label="Finance",
            icon="dollar-sign",
            path="/admin/finance",
            component="FinanceAdminPanel",
            order=10,
            permission="finance.view_admin",
        )
    """

    def __init__(self):
        self._modules: Dict[str, Dict[str, Any]] = {}
        self._admin_sections: List[AdminSection] = []
        self._knowledge_categories: List[KnowledgeCategoryDef] = []
        self._agent_tools: List[AgentTool] = []
        self._compliance_rules: List[ComplianceRule] = []
        self._chat_commands: Dict[str, ChatCommand] = {}
        self._dashboard_widgets: List[DashboardWidget] = []
        self._translation_glossaries: List[TranslationGlossary] = []
        self._mcp_endpoints: List[MCPEndpoint] = []
        self._document_templates: List[DocumentTemplate] = []
        self._rbac_policies: List[RBACPolicyDef] = []
        self._hooks: Dict[str, List[Callable]] = defaultdict(list)

    # ------------------------------------------------------------------
    # Module registration
    # ------------------------------------------------------------------

    def register(self, module_id: str, name: str, version: str = "1.0.0", **meta):
        """Register a module with the registry."""
        if module_id in self._modules:
            logger.warning("Module %s already registered; skipping duplicate.", module_id)
            return
        self._modules[module_id] = {
            "id": module_id,
            "name": name,
            "version": version,
            "meta": meta,
        }
        logger.info("Registered module: %s v%s", name, version)

    def unregister(self, module_id: str):
        """Remove a module and all its registered items."""
        self._admin_sections = [s for s in self._admin_sections if s.module_id != module_id]
        self._knowledge_categories = [c for c in self._knowledge_categories if c.module_id != module_id]
        self._agent_tools = [t for t in self._agent_tools if t.module_id != module_id]
        self._compliance_rules = [r for r in self._compliance_rules if r.module_id != module_id]
        self._chat_commands = {k: v for k, v in self._chat_commands.items() if v.module_id != module_id}
        self._dashboard_widgets = [w for w in self._dashboard_widgets if w.module_id != module_id]
        self._translation_glossaries = [g for g in self._translation_glossaries if g.module_id != module_id]
        self._mcp_endpoints = [e for e in self._mcp_endpoints if e.module_id != module_id]
        self._document_templates = [t for t in self._document_templates if t.module_id != module_id]
        self._rbac_policies = [p for p in self._rbac_policies if p.module_id != module_id]
        self._hooks.pop(module_id, None)
        self._modules.pop(module_id, None)
        logger.info("Unregistered module: %s", module_id)

    # ------------------------------------------------------------------
    # 10 hook-registration methods
    # ------------------------------------------------------------------

    def register_admin_section(
        self, module_id: str, label: str, icon: str, path: str,
        component: str, order: int = 0, permission: str = "",
    ):
        sec = AdminSection(
            module_id=module_id, label=label, icon=icon, path=path,
            component=component, order=order, permission=permission,
        )
        self._admin_sections.append(sec)
        logger.info("Registered admin section %s for %s", label, module_id)
        return sec

    def register_knowledge_category(
        self, module_id: str, slug: str, name: str, description: str = "",
        parent_slug: str = "", icon: str = "", color: str = "#3B82F6",
    ):
        cat = KnowledgeCategoryDef(
            module_id=module_id, slug=slug, name=name,
            description=description, parent_slug=parent_slug,
            icon=icon, color=color,
        )
        self._knowledge_categories.append(cat)
        logger.info("Registered knowledge category %s for %s", name, module_id)
        return cat

    def register_agent_tool(
        self, module_id: str, name: str, description: str,
        handler: Callable, parameters_schema: Dict[str, Any] = None,
        permission: str = "",
    ):
        tool = AgentTool(
            module_id=module_id, name=name, description=description,
            handler=handler,
            parameters_schema=parameters_schema or {},
            permission=permission,
        )
        self._agent_tools.append(tool)
        logger.info("Registered agent tool %s for %s", name, module_id)
        return tool

    def register_compliance_rule(
        self, module_id: str, rule_id: str, name: str, description: str,
        severity: str = "warning", check_handler: Callable = None,
        remediation: str = "",
    ):
        rule = ComplianceRule(
            module_id=module_id, rule_id=rule_id, name=name,
            description=description, severity=severity,
            check_handler=check_handler, remediation=remediation,
        )
        self._compliance_rules.append(rule)
        logger.info("Registered compliance rule %s for %s", rule_id, module_id)
        return rule

    def register_chat_command(
        self, module_id: str, command: str, description: str,
        handler: Callable, requires_auth: bool = True,
    ):
        cmd = ChatCommand(
            module_id=module_id, command=command,
            description=description, handler=handler,
            requires_auth=requires_auth,
        )
        self._chat_commands[command] = cmd
        logger.info("Registered chat command %s for %s", command, module_id)
        return cmd

    def register_dashboard_widget(
        self, module_id: str, widget_id: str, label: str, component: str,
        api_endpoint: str, order: int = 0, refresh_interval: int = 0,
        permission: str = "",
    ):
        widget = DashboardWidget(
            module_id=module_id, widget_id=widget_id, label=label,
            component=component, api_endpoint=api_endpoint,
            order=order, refresh_interval=refresh_interval,
            permission=permission,
        )
        self._dashboard_widgets.append(widget)
        logger.info("Registered dashboard widget %s for %s", widget_id, module_id)
        return widget

    def register_translation_glossary(
        self, module_id: str, source_lang: str, target_lang: str,
        glossary: Dict[str, str],
    ):
        gl = TranslationGlossary(
            module_id=module_id, source_lang=source_lang,
            target_lang=target_lang, glossary=glossary,
        )
        self._translation_glossaries.append(gl)
        logger.info("Registered translation glossary %s→%s for %s", source_lang, target_lang, module_id)
        return gl

    def register_mcp_endpoint(
        self, module_id: str, endpoint_id: str, name: str, description: str,
        path: str, methods: List[str] = None, handler: Callable = None,
        schema: Dict[str, Any] = None,
    ):
        ep = MCPEndpoint(
            module_id=module_id, endpoint_id=endpoint_id, name=name,
            description=description, path=path,
            methods=methods or ["POST"],
            handler=handler, schema=schema or {},
        )
        self._mcp_endpoints.append(ep)
        logger.info("Registered MCP endpoint %s for %s", endpoint_id, module_id)
        return ep

    def register_document_template(
        self, module_id: str, template_id: str, name: str,
        description: str = "", file_extension: str = "docx",
        generator: Callable = None,
    ):
        tmpl = DocumentTemplate(
            module_id=module_id, template_id=template_id,
            name=name, description=description,
            file_extension=file_extension, generator=generator,
        )
        self._document_templates.append(tmpl)
        logger.info("Registered document template %s for %s", template_id, module_id)
        return tmpl

    def register_rbac_policy(
        self, module_id: str, policy_name: str, effect: str, action: str,
        resource: str, conditions: Dict[str, Any] = None, priority: int = 0,
    ):
        pol = RBACPolicyDef(
            module_id=module_id, policy_name=policy_name,
            effect=effect, action=action, resource=resource,
            conditions=conditions or {}, priority=priority,
        )
        self._rbac_policies.append(pol)
        logger.info("Registered RBAC policy %s for %s", policy_name, module_id)
        return pol

    # ------------------------------------------------------------------
    # Query helpers
    # ------------------------------------------------------------------

    def get_module(self, module_id: str) -> Optional[Dict[str, Any]]:
        return self._modules.get(module_id)

    def list_modules(self) -> List[Dict[str, Any]]:
        return list(self._modules.values())

    @property
    def admin_sections(self) -> List[AdminSection]:
        return sorted(self._admin_sections, key=lambda s: s.order)

    @property
    def knowledge_categories(self) -> List[KnowledgeCategoryDef]:
        return self._knowledge_categories

    @property
    def agent_tools(self) -> List[AgentTool]:
        return self._agent_tools

    @property
    def compliance_rules(self) -> List[ComplianceRule]:
        return self._compliance_rules

    @property
    def chat_commands(self) -> Dict[str, ChatCommand]:
        return dict(self._chat_commands)

    @property
    def dashboard_widgets(self) -> List[DashboardWidget]:
        return sorted(self._dashboard_widgets, key=lambda w: w.order)

    @property
    def translation_glossaries(self) -> List[TranslationGlossary]:
        return self._translation_glossaries

    @property
    def mcp_endpoints(self) -> List[MCPEndpoint]:
        return self._mcp_endpoints

    @property
    def document_templates(self) -> List[DocumentTemplate]:
        return self._document_templates

    @property
    def rbac_policies(self) -> List[RBACPolicyDef]:
        return sorted(self._rbac_policies, key=lambda p: -p.priority)

    # ------------------------------------------------------------------
    # Generic hook support
    # ------------------------------------------------------------------

    def add_hook(self, module_id: str, hook_name: str, callback: Callable):
        self._hooks[f"{module_id}.{hook_name}"].append(callback)

    def call_hook(self, module_id: str, hook_name: str, *args, **kwargs) -> List[Any]:
        key = f"{module_id}.{hook_name}"
        results = []
        for cb in self._hooks.get(key, []):
            try:
                results.append(cb(*args, **kwargs))
            except Exception:
                logger.exception("Error calling hook %s.%s", module_id, hook_name)
        return results

    # ------------------------------------------------------------------
    # Serialisation helpers (for API responses)
    # ------------------------------------------------------------------

    def serialise(self) -> Dict[str, Any]:
        """Return a JSON-safe dict of the full registry state."""
        from dataclasses import asdict
        return {
            "modules": self._modules,
            "admin_sections": [asdict(s) for s in self.admin_sections],
            "knowledge_categories": [asdict(c) for c in self.knowledge_categories],
            "agent_tools": [
                {k: v for k, v in asdict(t).items() if k != "handler"}
                for t in self.agent_tools
            ],
            "compliance_rules": [asdict(r) for r in self.compliance_rules],
            "chat_commands": {k: {k_: v for k_, v in asdict(cmd).items() if k_ != "handler"} for k, cmd in self.chat_commands.items()},
            "dashboard_widgets": [asdict(w) for w in self.dashboard_widgets],
            "translation_glossaries": [asdict(g) for g in self.translation_glossaries],
            "mcp_endpoints": [
                {k: v for k, v in asdict(e).items() if k != "handler"}
                for e in self.mcp_endpoints
            ],
            "document_templates": [
                {k: v for k, v in asdict(t).items() if k != "generator"}
                for t in self.document_templates
            ],
            "rbac_policies": [asdict(p) for p in self.rbac_policies],
        }


# Module-level singleton — import ``registry`` everywhere:
#   from apps.modules.registry import registry
registry = ModuleRegistry()
