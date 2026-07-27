"""Compliance check tool — verify regulatory compliance against standards."""

import logging
import os
import json
from datetime import datetime, timezone
from typing import Any

logger = logging.getLogger(__name__)

COMPLIANCE_DIR = os.getenv("COMPLIANCE_DIR", "/data/airgapped/ai_service/compliance_rules")


class ComplianceCheckTool:
    """Check documents and processes against regulatory requirements.

    Supports common frameworks: GDPR, PIPEDA, SOC2, ISO 27001.
    Rules are stored per-tenant as JSON rule files.
    """

    # Built-in compliance rule templates
    BUILTIN_RULES = {
        "GDPR": {
            "name": "General Data Protection Regulation",
            "checks": [
                {"id": "gdpr-1", "category": "data_consent", "description": "Verify consent mechanisms exist for personal data collection"},
                {"id": "gdpr-2", "category": "data_minimization", "description": "Ensure only necessary personal data is collected"},
                {"id": "gdpr-3", "category": "data_retention", "description": "Verify data retention policies are defined and enforced"},
                {"id": "gdpr-4", "category": "right_to_erasure", "description": "Confirm data deletion procedures exist"},
                {"id": "gdpr-5", "category": "data_portability", "description": "Verify data can be exported in portable formats"},
                {"id": "gdpr-6", "category": "breach_notification", "description": "Ensure 72-hour breach notification procedures are in place"},
                {"id": "gdpr-7", "category": "privacy_policy", "description": "Confirm privacy policy is accessible and up-to-date"},
                {"id": "gdpr-8", "category": "dpia", "description": "Verify Data Protection Impact Assessments for high-risk processing"},
            ],
        },
        "PIPEDA": {
            "name": "Personal Information Protection and Electronic Documents Act (Canada)",
            "checks": [
                {"id": "pipeda-1", "category": "accountability", "description": "Verify privacy officer is designated and accountable"},
                {"id": "pipeda-2", "category": "consent", "description": "Ensure meaningful consent is obtained for data collection"},
                {"id": "pipeda-3", "category": "limiting_collection", "description": "Confirm data collection is limited to what is necessary"},
                {"id": "pipeda-4", "category": "accuracy", "description": "Verify procedures exist to keep personal information accurate"},
                {"id": "pipeda-5", "category": "safeguards", "description": "Confirm appropriate security measures protect personal data"},
                {"id": "pipeda-6", "category": "openness", "description": "Verify privacy practices are transparent and accessible"},
                {"id": "pipeda-7", "category": "access", "description": "Ensure individuals can access their personal information"},
                {"id": "pipeda-8", "category": "compliance", "description": "Verify complaint procedures exist for privacy concerns"},
            ],
        },
        "SOC2": {
            "name": "SOC 2 Type II",
            "checks": [
                {"id": "soc2-1", "category": "access_control", "description": "Verify logical access controls are in place and reviewed"},
                {"id": "soc2-2", "category": "encryption", "description": "Confirm data encryption at rest and in transit"},
                {"id": "soc2-3", "category": "monitoring", "description": "Verify monitoring and alerting for security events"},
                {"id": "soc2-4", "category": "change_management", "description": "Confirm change management procedures are documented"},
                {"id": "soc2-5", "category": "incident_response", "description": "Verify incident response plan exists and is tested"},
                {"id": "soc2-6", "category": "backup", "description": "Confirm backup and recovery procedures are in place"},
            ],
        },
        "ISO27001": {
            "name": "ISO 27001 Information Security Management",
            "checks": [
                {"id": "iso-1", "category": "risk_assessment", "description": "Verify information security risk assessment is performed"},
                {"id": "iso-2", "category": "policy", "description": "Confirm information security policy is defined and approved"},
                {"id": "iso-3", "category": "asset_management", "description": "Verify inventory of information assets is maintained"},
                {"id": "iso-4", "category": "access_control", "description": "Confirm access control policy is implemented"},
                {"id": "iso-5", "category": "cryptography", "description": "Verify cryptographic controls are appropriately applied"},
                {"id": "iso-6", "category": "physical_security", "description": "Confirm physical security measures are in place"},
            ],
        },
    }

    def __init__(self, compliance_dir: str = COMPLIANCE_DIR):
        self.compliance_dir = compliance_dir
        os.makedirs(compliance_dir, exist_ok=True)

    async def execute(
        self,
        regulation: str,
        scope: str = "all",
        tenant_id: str = "default",
    ) -> dict:
        """Run a compliance check against a specific regulation.

        Args:
            regulation: Regulation/standard to check (GDPR, PIPEDA, SOC2, ISO27001).
            scope: Scope of the check (documents, access_policies, data_handling, all).
            tenant_id: Tenant ID for the check.

        Returns:
            Dict with compliance findings.
        """
        logger.info("Compliance check: regulation=%s scope=%s tenant=%s", regulation, scope, tenant_id)

        reg_upper = regulation.upper().replace("-", "").replace(" ", "")
        # Map common variations
        reg_key = {
            "GDPR": "GDPR",
            "PIPEDA": "PIPEDA",
            "SOC2": "SOC2",
            "SOC2TYPEII": "SOC2",
            "ISO27001": "ISO27001",
            "ISO27001": "ISO27001",
        }.get(reg_upper, reg_upper)

        rules = self.BUILTIN_RULES.get(reg_key)
        if not rules:
            # Try loading custom rules
            rules = self._load_custom_rules(reg_key, tenant_id)
            if not rules:
                return {
                    "error": f"Unknown regulation: {regulation}",
                    "available": list(self.BUILTIN_RULES.keys()),
                    "status": "not_found",
                }

        # Load tenant-specific compliance data
        tenant_data = self._load_tenant_compliance_data(tenant_id)

        # Run checks
        findings = []
        for check in rules["checks"]:
            # For each check, evaluate based on scope and tenant data
            status = self._evaluate_check(check, scope, tenant_data)
            findings.append({
                "check_id": check["id"],
                "category": check["category"],
                "description": check["description"],
                "status": status["status"],
                "details": status["details"],
                "severity": status.get("severity", "medium"),
            })

        # Calculate overall compliance
        compliant_count = sum(1 for f in findings if f["status"] == "compliant")
        total_count = len(findings)
        compliance_pct = round(compliant_count / total_count * 100, 1) if total_count else 0

        result = {
            "regulation": rules["name"],
            "regulation_key": reg_key,
            "scope": scope,
            "tenant_id": tenant_id,
            "overall_compliance": compliance_pct,
            "total_checks": total_count,
            "compliant": compliant_count,
            "non_compliant": total_count - compliant_count,
            "findings": findings,
            "checked_at": datetime.now(timezone.utc).isoformat(),
        }

        # Save check result
        self._save_check_result(tenant_id, reg_key, result)

        return result

    def _load_custom_rules(self, reg_key: str, tenant_id: str) -> dict | None:
        """Load custom compliance rules for a regulation."""
        filepath = os.path.join(self.compliance_dir, f"{reg_key}_{tenant_id}.json")
        if os.path.exists(filepath):
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    return json.load(f)
            except (json.JSONDecodeError, OSError):
                return None
        return None

    def _load_tenant_compliance_data(self, tenant_id: str) -> dict:
        """Load compliance configuration data for a tenant."""
        filepath = os.path.join(self.compliance_dir, f"{tenant_id}_compliance_data.json")
        if os.path.exists(filepath):
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    return json.load(f)
            except (json.JSONDecodeError, OSError):
                pass
        return {}

    def _evaluate_check(self, check: dict, scope: str, tenant_data: dict) -> dict:
        """Evaluate a single compliance check. Returns status and details."""
        # If tenant has explicit compliance data, use it
        check_data = tenant_data.get(check["id"], {})
        if check_data:
            return {
                "status": check_data.get("status", "needs_review"),
                "details": check_data.get("details", f"Based on tenant data for {check['category']}"),
                "severity": check_data.get("severity", "medium"),
            }

        # Default: mark as needs_review since we cannot verify in an air-gapped system
        # without explicit compliance documentation
        return {
            "status": "needs_review",
            "details": f"Compliance check for {check['category']} requires manual review. "
                       f"No automated verification data available.",
            "severity": "medium",
        }

    def _save_check_result(self, tenant_id: str, reg_key: str, result: dict):
        """Save a compliance check result."""
        result_dir = os.path.join(self.compliance_dir, "results", tenant_id)
        os.makedirs(result_dir, exist_ok=True)
        timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        filepath = os.path.join(result_dir, f"{reg_key}_{timestamp}.json")
        try:
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(result, f, indent=2, ensure_ascii=False)
        except OSError as exc:
            logger.error("Failed to save compliance result: %s", exc)