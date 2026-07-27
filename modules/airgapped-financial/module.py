"""AirGapped Financial Module — FINTRAC, FSRA, AML/ATF compliance."""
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
    name="financial",
    version="0.1.0",
    description="FINTRAC, FSRA, AML/ATF compliance workflows for financial services.",
    dependencies=["compliance"],
)

def register():
    """Called by the module loader to register this module."""
    return MODULE_CONFIG
