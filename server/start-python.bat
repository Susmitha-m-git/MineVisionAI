@echo off
echo Starting FastAPI backend on port 8000...
cd app
uvicorn main:app --host 0.0.0.0 --port 8000 --reload