FROM python:3.12-slim

WORKDIR /app

# System deps for pymupdf
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Create data directories
RUN mkdir -p /data/airgapped/ai_service/glossaries \
    /data/airgapped/ai_service/knowledge_base \
    /data/airgapped/ai_service/conversations \
    /data/airgapped/ai_service/tenants \
    /data/airgapped/ai_service/notifications \
    /data/airgapped/ai_service/rbac_policies \
    /data/airgapped/ai_service/compliance_rules

EXPOSE 8001

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD python -c "import httpx; r = httpx.get('http://localhost:8001/health'); r.raise_for_status()" || exit 1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001", "--log-level", "info"]