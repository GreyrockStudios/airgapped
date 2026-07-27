"""AirGapped Module System — Plugin API for extensible vertical modules."""
from .registry import registry, ModuleRegistry
from .plugin_api import BaseModule, ModuleConfig, register_module, admin_section

__all__ = ["registry", "ModuleRegistry", "BaseModule", "ModuleConfig", "register_module", "admin_section"]
