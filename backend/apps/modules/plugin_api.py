"""
plugin_api — base classes and decorators for AirGapped modules.

Modules should subclass ``BaseModule`` and register via the
``@register_module`` decorator (or call ``registry.register()`` directly).

Example::

    from apps.modules.plugin_api import BaseModule, register_module

    class FinanceModule(BaseModule):
        module_id = "finance"
        name = "Finance"
        version = "1.0.0"

        def on_register(self):
            self.registry.register_admin_section(
                module_id=self.module_id,
                label="Finance",
                icon="dollar-sign",
                path="/admin/finance",
                component="FinanceAdminPanel",
            )

    register_module(FinanceModule)
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional

from .registry import registry


# ---------------------------------------------------------------------------
# ModuleConfig dataclass
# ---------------------------------------------------------------------------

@dataclass
class ModuleConfig:
    """Configuration descriptor for a module."""

    module_id: str
    name: str
    version: str = "1.0.0"
    description: str = ""
    author: str = ""
    dependencies: List[str] = field(default_factory=list)
    settings: Dict[str, Any] = field(default_factory=dict)
    enabled: bool = True


# ---------------------------------------------------------------------------
# BaseModule
# ---------------------------------------------------------------------------

class BaseModule:
    """
    Base class for all AirGapped modules.

    Subclass this and override ``on_register`` to hook into the registry.
    """

    # These should be set on the subclass:
    module_id: str = ""
    name: str = ""
    version: str = "1.0.0"
    description: str = ""
    author: str = ""
    dependencies: List[str] = []

    def __init__(self):
        self._config: Optional[ModuleConfig] = None

    @property
    def config(self) -> ModuleConfig:
        if self._config is None:
            self._config = ModuleConfig(
                module_id=self.module_id,
                name=self.name,
                version=self.version,
                description=self.description,
                author=self.author,
                dependencies=list(self.dependencies),
            )
        return self._config

    @property
    def registry(self):
        """Convenience accessor for the global registry."""
        return registry

    def on_register(self):
        """Override this to register hooks when the module is loaded."""
        pass

    def on_unregister(self):
        """Override this to clean up when the module is unloaded."""
        pass

    def __repr__(self):
        return f"<{self.__class__.__name__} id={self.module_id!r} v{self.version}>"


# ---------------------------------------------------------------------------
# Decorator-based registration
# ---------------------------------------------------------------------------

_module_classes: List[type] = []


def register_module(cls_or_instance):
    """
    Register a module class (or instance) with the global registry.

    Can be used as a class decorator or called directly::

        @register_module
        class MyModule(BaseModule):
            module_id = "my"
            name = "My Module"

            def on_register(self):
                self.registry.register_admin_section(...)

    Or::

        my = MyModule()
        register_module(my)
    """
    if isinstance(cls_or_instance, type):
        cls = cls_or_instance
        instance = cls()
    else:
        instance = cls_or_instance

    # Register metadata
    registry.register(
        module_id=instance.module_id,
        name=instance.name,
        version=instance.version,
        description=instance.description,
        author=instance.author,
        dependencies=instance.dependencies,
    )

    # Call the module's hook-registration method
    instance.on_register()

    _module_classes.append(type(instance))
    return instance


def get_registered_modules() -> List[type]:
    """Return all module classes that have been registered."""
    return list(_module_classes)


def load_all_modules():
    """
    Import all modules listed in Django settings.MODULES and register them.

    Add to settings.py::

        MODULES = [
            "apps.finance.module",
            "apps.compliance.module",
        ]
    """
    from django.conf import settings

    module_paths = getattr(settings, "MODULES", [])
    for module_path in module_paths:
        try:
            __import__(module_path)
            logger = __import__("logging").getLogger(__name__)
            logger.info("Loaded module: %s", module_path)
        except ImportError:
            logger = __import__("logging").getLogger(__name__)
            logger.exception("Failed to load module: %s", module_path)


# ---------------------------------------------------------------------------
# Convenience decorators for individual hooks
# ---------------------------------------------------------------------------

def admin_section(label: str, icon: str, path: str, component: str,
                  order: int = 0, permission: str = ""):
    """Decorator to register an admin section on a module method."""
    def decorator(method):
        def wrapper(self, *args, **kwargs):
            self.registry.register_admin_section(
                module_id=self.module_id, label=label, icon=icon,
                path=path, component=component, order=order,
                permission=permission,
            )
            return method(self, *args, **kwargs)
        return wrapper
    return decorator


def knowledge_category(slug: str, name: str, **kwargs):
    """Decorator to register a knowledge category on a module method."""
    def decorator(method):
        def wrapper(self, *args, **kw):
            self.registry.register_knowledge_category(
                module_id=self.module_id, slug=slug, name=name, **kwargs,
            )
            return method(self, *args, **kw)
        return wrapper
    return decorator


def agent_tool(name: str, description: str, parameters_schema: Dict[str, Any] = None,
               permission: str = ""):
    """Decorator to register an agent tool on a module method."""
    def decorator(method):
        def wrapper(self, *args, **kwargs):
            self.registry.register_agent_tool(
                module_id=self.module_id, name=name,
                description=description, handler=method,
                parameters_schema=parameters_schema, permission=permission,
            )
            return method(self, *args, **kwargs)
        return wrapper
    return decorator


def dashboard_widget(widget_id: str, label: str, component: str,
                     api_endpoint: str, order: int = 0,
                     refresh_interval: int = 0, permission: str = ""):
    """Decorator to register a dashboard widget on a module method."""
    def decorator(method):
        def wrapper(self, *args, **kwargs):
            self.registry.register_dashboard_widget(
                module_id=self.module_id, widget_id=widget_id,
                label=label, component=component,
                api_endpoint=api_endpoint, order=order,
                refresh_interval=refresh_interval, permission=permission,
            )
            return method(self, *args, **kwargs)
        return wrapper
    return decorator
