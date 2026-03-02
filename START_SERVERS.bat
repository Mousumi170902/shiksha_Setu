@echo off
REM Shiksha Setu - Start Both Frontend and Backend
REM This script starts both servers in separate windows

echo ========================================
echo   SHIKSHA SETU - Development Server
echo ========================================
echo.
echo Starting Frontend (Vite) on port 5174...
start cmd /k "cd /d f:\shiksha-setu\shiksha-setu-frontend && npm run dev"

timeout /t 3 /nobreak

echo Starting Backend (Spring Boot) on port 8080...
start cmd /k "cd /d f:\shiksha-setu\shiksha-setu-backend && java -jar target/lms-backend-0.0.1-SNAPSHOT.jar"

timeout /t 3 /nobreak

echo.
echo ========================================
echo   ✅ Both servers starting...
echo ========================================
echo.
echo Frontend:  http://localhost:5174
echo Backend:   http://localhost:8080
echo Swagger:   http://localhost:8080/swagger-ui.html
echo.
echo Press any key to close this window...
pause

