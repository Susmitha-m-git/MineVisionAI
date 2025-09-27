@echo off
echo Starting Mining AI System...
echo.

echo Installing Python dependencies...
cd server
pip install -r requirements.txt

echo.
echo Installing Node.js dependencies...
cd ..
npm install

echo.
echo Starting all services...
start "Node.js Backend" cmd /k "cd server && node index.js"
start "FastAPI Backend" cmd /k "cd server && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
start "Frontend" cmd /k "npm run dev"

echo.
echo All services started!
echo - Frontend: http://localhost:5173
echo - Node.js API: http://localhost:4000
echo - FastAPI: http://localhost:8000
echo.
pause