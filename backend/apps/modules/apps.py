from django.apps import AppConfig


class ModulesConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.modules'
    verbose_name = 'Module Registry'

    def ready(self):
        from . import registry  # noqa: F401 — ensure registry is initialised on startup
