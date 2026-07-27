FROM python:3.9-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    curl \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Upgrade pip and set extended timeouts
RUN pip install --upgrade pip

# Set pip configuration for extended timeouts and retries
RUN pip config set global.timeout 1000
RUN pip config set global.retries 5

# Copy requirements and install Python dependencies with extended timeout
COPY requirements.txt .

# Install packages one by one to handle large downloads better
RUN pip install --timeout=1000 --retries=5 fastapi==0.104.1
RUN pip install --timeout=1000 --retries=5 uvicorn==0.24.0  
RUN pip install --timeout=1000 --retries=5 pydantic==2.5.0
RUN pip install --timeout=1000 --retries=5 "numpy>=1.21.0,<2.0.0"
RUN pip install --timeout=1000 --retries=5 scipy
RUN pip install --timeout=1000 --retries=5 "accelerate>=0.25.0"

# Install PyTorch with CPU support (smaller download)
RUN pip install --timeout=1000 --retries=5 torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu

# Install transformers last (this will use the already installed PyTorch)
RUN pip install --timeout=1000 --retries=5 "transformers>=4.44.0"

# Copy application code
COPY main.py .

# Expose port
EXPOSE 8000

# Run the application
CMD ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]








