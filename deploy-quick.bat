@echo off
echo 🚀 Sasi Portfolio Deployment Setup
echo ==================================

REM Check if git is initialized
if not exist ".git" (
    echo 📁 Initializing Git repository...
    git init
    echo ✅ Git repository initialized
) else (
    echo ✅ Git repository already exists
)

REM Check if .env exists
if not exist ".env" (
    echo ⚠️  .env file not found!
    echo 📝 Please create a .env file with your configuration:
    echo.
    echo PORT=3001
    echo MAIL_USER=your-email@gmail.com
    echo MAIL_APP_PASSWORD=your-gmail-app-password
    echo JWT_SECRET=your-secret-key
    echo.
) else (
    echo ✅ .env file found
)

REM Add all files
echo 📦 Adding files to Git...
git add .

REM Check if there are changes to commit
git diff --staged --quiet
if %errorlevel% equ 0 (
    echo ✅ No changes to commit
) else (
    echo 💾 Committing changes...
    git commit -m "Update portfolio website for deployment"
    echo ✅ Changes committed
)

echo.
echo 🎯 Next Steps:
echo 1. Create a GitHub repository at https://github.com/new
echo 2. Run these commands (replace YOUR_USERNAME with your GitHub username):
echo    git remote add origin https://github.com/YOUR_USERNAME/sasiportfolio.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo 3. Choose a hosting platform:
echo    - Render (Free): https://render.com
echo    - Railway: https://railway.app
echo    - Heroku: https://heroku.com
echo.
echo 📖 See deploy.md for detailed deployment instructions
echo.
echo ✨ Good luck with your deployment!
pause
