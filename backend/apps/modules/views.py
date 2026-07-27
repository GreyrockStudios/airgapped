from rest_framework import permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .registry import registry


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and (request.user.role == 'admin' or request.user.is_staff or request.user.is_superuser)
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def list_modules(request):
    """List all registered modules and their metadata."""
    return Response({
        'modules': registry.list_modules(),
        'count': len(registry.list_modules()),
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def module_detail(request, module_id):
    """Get details for a specific module."""
    module = registry.get_module(module_id)
    if not module:
        return Response({'error': 'Module not found'}, status=404)
    return Response(module)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def registry_state(request):
    """Full registry state (admin-visible hook listings)."""
    return Response(registry.serialise())


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def admin_sections(request):
    """List admin portal sections registered by modules."""
    from dataclasses import asdict
    sections = [asdict(s) for s in registry.admin_sections]
    return Response({'sections': sections, 'count': len(sections)})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def knowledge_categories(request):
    """List knowledge categories registered by modules."""
    from dataclasses import asdict
    categories = [asdict(c) for c in registry.knowledge_categories]
    return Response({'categories': categories, 'count': len(categories)})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def agent_tools(request):
    """List agent tools registered by modules."""
    from dataclasses import asdict
    tools = [
        {k: v for k, v in asdict(t).items() if k != 'handler'}
        for t in registry.agent_tools
    ]
    return Response({'tools': tools, 'count': len(tools)})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def chat_commands(request):
    """List chat commands registered by modules."""
    from dataclasses import asdict
    commands = {
        k: {k_: v for k_, v in asdict(cmd).items() if k_ != 'handler'}
        for k, cmd in registry.chat_commands.items()
    }
    return Response({'commands': commands, 'count': len(commands)})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_widgets(request):
    """List dashboard widgets registered by modules."""
    from dataclasses import asdict
    widgets = [asdict(w) for w in registry.dashboard_widgets]
    return Response({'widgets': widgets, 'count': len(widgets)})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def translation_glossaries(request):
    """List translation glossaries registered by modules."""
    from dataclasses import asdict
    glossaries = [asdict(g) for g in registry.translation_glossaries]
    return Response({'glossaries': glossaries, 'count': len(glossaries)})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def mcp_endpoints(request):
    """List MCP endpoints registered by modules."""
    from dataclasses import asdict
    endpoints = [
        {k: v for k, v in asdict(e).items() if k != 'handler'}
        for e in registry.mcp_endpoints
    ]
    return Response({'endpoints': endpoints, 'count': len(endpoints)})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def document_templates(request):
    """List document templates registered by modules."""
    from dataclasses import asdict
    templates = [
        {k: v for k, v in asdict(t).items() if k != 'generator'}
        for t in registry.document_templates
    ]
    return Response({'templates': templates, 'count': len(templates)})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def rbac_policies(request):
    """List RBAC policies registered by modules."""
    from dataclasses import asdict
    policies = [asdict(p) for p in registry.rbac_policies]
    return Response({'policies': policies, 'count': len(policies)})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def compliance_rules(request):
    """List compliance rules registered by modules."""
    from dataclasses import asdict
    rules = [
        {k: v for k, v in asdict(r).items() if k != 'check_handler'}
        for r in registry.compliance_rules
    ]
    return Response({'rules': rules, 'count': len(rules)})
