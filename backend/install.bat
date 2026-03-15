@echo off
REM Smart Recruitment & ATS Backend - Installation Script for Windows
REM This script automates the backend setup process

echo ==========================================
echo Smart Recruitment ^& ATS Backend Setup
echo ==========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo X Node.js is not installed. Please install Node.js first.
    echo Visit: https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version
echo [OK] npm is installed
npm --version
echo.

REM Check if MongoDB is installed
where mongod >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] MongoDB is installed
) else (
    echo [!] MongoDB not found locally. You can use MongoDB Atlas instead.
)
echo.

REM Install dependencies
echo Installing dependencies...
call npm install

if %ERRORLEVEL% EQU 0 (
    echo [OK] Dependencies installed successfully
) else (
    echo [X] Failed to install dependencies
    pause
    exit /b 1
)
echo.

REM Check if .env exists
if exist .env (
    echo [OK] .env file already exists
) else (
    echo [!] .env file not found. Please configure it before starting the server.
    echo.
    echo Required environment variables:
    echo   MONGO_URI=mongodb://localhost:27017/ats_database
    echo   JWT_SECRET=your_secret_key_here
    echo   EMAIL_USER=your_email@gmail.com
    echo   EMAIL_PASS=your_gmail_app_password
    echo   PORT=5000
    echo   NODE_ENV=development
)
echo.

REM Create uploads directory if it doesn't exist
if not exist "uploads\resumes" (
    mkdir uploads\resumes
    echo [OK] Created uploads\resumes directory
)
echo.

echo ==========================================
echo Installation Complete!
echo ==========================================
echo.
echo Next steps:
echo 1. Configure your .env file with database and email credentials
echo 2. Start MongoDB (if using local): mongod
echo 3. Start the server: npm run dev
echo 4. Test the API: curl http://localhost:5000/api/health
echo.
echo Documentation:
echo   - README.md - Complete documentation
echo   - SETUP_GUIDE.md - Detailed setup instructions
echo   - API_TESTING.md - API endpoint examples
echo   - QUICK_REFERENCE.md - Quick commands
echo.
echo Happy coding!
echo.
pause
