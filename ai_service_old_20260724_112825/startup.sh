#!/bin/bash

# Install missing dependencies
echo "Installing missing dependencies..."
pip install httpx==0.25.2

# Start the application
echo "Starting AI service..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --workers 1
