"""Glossary tool — per-tenant translation glossary for EN to FR-CA."""

import json
import logging
import os
from typing import Any

logger = logging.getLogger(__name__)


class GlossaryTool:
    """Manage per-tenant translation glossaries for company-specific terminology.

    Glossaries are stored as JSON files mapping English terms to their
    Canadian French equivalents, with optional context notes.
    """

    def __init__(self, glossary_dir: str):
        self.glossary_dir = glossary_dir
        os.makedirs(glossary_dir, exist_ok=True)

    async def execute(
        self,
        term: str,
        tenant_id: str = "default",
        direction: str = "en_to_fr",
    ) -> dict:
        """Look up a term in the translation glossary.

        Args:
            term: The term to look up (English or French depending on direction).
            tenant_id: Tenant ID for tenant-specific glossary.
            direction: Translation direction (en_to_fr or fr_to_en).

        Returns:
            Dict with the translation and any context notes.
        """
        logger.info("Glossary lookup: term=%r tenant=%s direction=%s", term, tenant_id, direction)

        glossary = self._load_glossary(tenant_id)

        # Normalize search term
        search_term = term.strip().lower()

        # Try exact match first
        if direction == "en_to_fr":
            result = self._lookup_en_to_fr(search_term, glossary)
        else:
            result = self._lookup_fr_to_en(search_term, glossary)

        if result:
            return result

        # Try partial match (word contains)
        for entry in glossary.get("entries", []):
            en_term = entry.get("en", "").lower()
            fr_term = entry.get("fr", "").lower()

            if direction == "en_to_fr" and search_term in en_term:
                return {
                    "term": term,
                    "translation": entry.get("fr", ""),
                    "context": entry.get("context", ""),
                    "match_type": "partial",
                    "tenant_id": tenant_id,
                }
            elif direction == "fr_to_en" and search_term in fr_term:
                return {
                    "term": term,
                    "translation": entry.get("en", ""),
                    "context": entry.get("context", ""),
                    "match_type": "partial",
                    "tenant_id": tenant_id,
                }

        return {
            "term": term,
            "translation": None,
            "match_type": "none",
            "tenant_id": tenant_id,
            "message": f"No glossary entry found for '{term}'. "
                       f"The LLM should translate using standard Canadian French conventions.",
        }

    def _lookup_en_to_fr(self, search_term: str, glossary: dict) -> dict | None:
        """Look up an English term in the glossary."""
        for entry in glossary.get("entries", []):
            if entry.get("en", "").lower() == search_term:
                return {
                    "term": search_term,
                    "translation": entry.get("fr", ""),
                    "context": entry.get("context", ""),
                    "match_type": "exact",
                    "tenant_id": glossary.get("tenant_id", "default"),
                }
        return None

    def _lookup_fr_to_en(self, search_term: str, glossary: dict) -> dict | None:
        """Look up a French term in the glossary (reverse lookup)."""
        for entry in glossary.get("entries", []):
            if entry.get("fr", "").lower() == search_term:
                return {
                    "term": search_term,
                    "translation": entry.get("en", ""),
                    "context": entry.get("context", ""),
                    "match_type": "exact",
                    "tenant_id": glossary.get("tenant_id", "default"),
                }
        return None

    def _load_glossary(self, tenant_id: str) -> dict:
        """Load the glossary for a tenant, with fallback to default."""
        # Try tenant-specific glossary first
        tenant_glossary_path = os.path.join(self.glossary_dir, f"{tenant_id}.json")
        if os.path.exists(tenant_glossary_path):
            try:
                with open(tenant_glossary_path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except (json.JSONDecodeError, OSError) as exc:
                logger.warning("Failed to load glossary for tenant %s: %s", tenant_id, exc)

        # Fall back to default glossary
        default_path = os.path.join(self.glossary_dir, "default.json")
        if os.path.exists(default_path):
            try:
                with open(default_path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except (json.JSONDecodeError, OSError) as exc:
                logger.warning("Failed to load default glossary: %s", exc)

        # Create and return a default glossary
        default_glossary = self._create_default_glossary()
        self._save_glossary("default", default_glossary)
        return default_glossary

    def _create_default_glossary(self) -> dict:
        """Create a default Canadian French glossary with common terms."""
        return {
            "tenant_id": "default",
            "language_pair": "en-fr-CA",
            "description": "Default Canadian French translation glossary",
            "entries": [
                {"en": "email", "fr": "courriel", "context": "Standard Canadian French for email"},
                {"en": "online", "fr": "en ligne", "context": "Canadian French preference"},
                {"en": "chat", "fr": "clavardage", "context": "Canadian French for online chat"},
                {"en": "spam", "fr": "pourriel", "context": "Canadian French for spam"},
                {"en": "podcast", "fr": "baladodiffusion", "context": "Canadian French for podcast"},
                {"en": "blog", "fr": "blogue", "context": "Canadian French for blog"},
                {"en": "website", "fr": "site Web", "context": "Canadian French for website"},
                {"en": "webinar", "fr": "webinaire", "context": "Canadian French for webinar"},
                {"en": "startup", "fr": "entreprise en démarrage", "context": "Canadian French for startup"},
                {"en": "download", "fr": "télécharger", "context": "Standard translation"},
                {"en": "upload", "fr": "téléverser", "context": "Canadian French preference over 'importer'"},
                {"en": "database", "fr": "base de données", "context": "Standard translation"},
                {"en": "software", "fr": "logiciel", "context": "Canadian French (not 'software')"},
                {"en": "hardware", "fr": "matériel", "context": "Canadian French for hardware"},
                {"en": "customer", "fr": "client", "context": "Standard business term"},
                {"en": "invoice", "fr": "facture", "context": "Standard business term"},
                {"en": "policy", "fr": "politique", "context": "Standard translation for organizational policy"},
                {"en": "compliance", "fr": "conformité", "context": "Standard translation for regulatory compliance"},
                {"en": "dashboard", "fr": "tableau de bord", "context": "Standard UI term"},
                {"en": "report", "fr": "rapport", "context": "Standard business term"},
            ],
        }

    def _save_glossary(self, tenant_id: str, glossary: dict):
        """Save a glossary to disk."""
        filepath = os.path.join(self.glossary_dir, f"{tenant_id}.json")
        try:
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(glossary, f, indent=2, ensure_ascii=False)
        except OSError as exc:
            logger.error("Failed to save glossary for tenant %s: %s", tenant_id, exc)