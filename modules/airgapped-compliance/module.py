"""
AirGapped Compliance Module — Base compliance framework.

Provides: policy lifecycle, audit trails, review scheduling, reporting.
Vertical modules (financial, healthcare, defense, legal) extend this.
"""
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class ModuleConfig:
    """Module registration configuration."""
    name: str
    version: str
    description: str
    dependencies: list[str] = field(default_factory=list)


MODULE_CONFIG = ModuleConfig(
    name="compliance",
    version="0.1.0",
    description="Base compliance framework: policy lifecycle, audits, reviews, reporting.",
    dependencies=[],  # Base module — no dependencies
)


def register():
    """Called by the module loader to register this module."""
    return MODULE_CONFIG
