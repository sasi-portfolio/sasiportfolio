@echo off
echo ========================================
echo    SasiShekhar Portfolio Website
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Install dependencies if needed
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

REM Initialize database if needed
if not exist "portfolio.db" (
    echo Initializing database...
    npm run init-db
)

REM Start the server
echo Starting portfolio website...
echo.
echo Portfolio: http://localhost:3001
echo Admin: http://localhost:3001/admin
echo.
echo Press Ctrl+C to stop the server
echo.

npm start
