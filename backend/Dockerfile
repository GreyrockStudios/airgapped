FROM python:3.12-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set work directory
WORKDIR /app

# Install system dependencies
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        postgresql-client \
        build-essential \
        libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir --timeout 1200 --retries 5 --default-timeout 1200 -r requirements.txt

# Copy project
COPY . /app/

# Create directories for static, media files, and logs
RUN mkdir -p /app/staticfiles /app/media /app/logs

# Collect static files
RUN python manage.py collectstatic --noinput 2>/dev/null || true

# Expose port
EXPOSE 8000

# Default command - use daphne for ASGI/WebSocket support
CMD ["daphne", "-b", "0.0.0.0", "-p", "8000", "ai_platform.asgi:application"]
