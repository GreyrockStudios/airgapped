#!/bin/bash

# Install missing dependencies
echo "Installing missing dependencies..."
pip install pdfplumber==0.10.3

# Start the application
echo "Starting RAG service..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --workers 1
