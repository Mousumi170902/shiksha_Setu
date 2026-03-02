# Shiksha Setu - Start Both Frontend and Backend in PowerShell
# This script starts both servers in separate windows

Write-Host "========================================" -ForegroundColor Green
Write-Host "  SHIKSHA SETU - Development Server" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Start Frontend
Write-Host "Starting Frontend (Vite) on port 5174..." -ForegroundColor Cyan
$frontendPath = "f:\shiksha-setu\shiksha-setu-frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendPath'; npm run dev"

Start-Sleep -Seconds 2

# Start Backend
Write-Host "Starting Backend (Spring Boot) on port 8080..." -ForegroundColor Cyan
$backendPath = "f:\shiksha-setu\shiksha-setu-backend"
$jarFile = "$backendPath\target\lms-backend-0.0.1-SNAPSHOT.jar"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; java -jar '$jarFile'"

Start-Sleep -Seconds 2

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✅ Both servers starting..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Frontend:  http://localhost:5174" -ForegroundColor Yellow
Write-Host "Backend:   http://localhost:8080" -ForegroundColor Yellow
Write-Host "Swagger:   http://localhost:8080/swagger-ui.html" -ForegroundColor Yellow
Write-Host ""
Write-Host "Both applications are now running in separate windows!" -ForegroundColor Green
Write-Host ""
