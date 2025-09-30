@echo off
echo ===================================
echo 🏥 NAMASTE-ICD11 Integration Service
echo ===================================
echo.
echo Starting backend server...
echo.

cd backend
start "NAMASTE Backend" cmd /k "node server.js"

timeout /t 5 /nobreak > nul

echo.
echo Starting frontend application...
echo.

cd ..\frontend
start "NAMASTE Frontend" cmd /k "npm run dev"

echo.
echo ✅ Both servers are starting!
echo.
echo 🌐 Frontend: http://localhost:5173
echo 🔧 Backend:  http://localhost:3000
echo 📚 API Docs: http://localhost:3000/api-docs
echo.
echo Press any key to continue...
pause > nul