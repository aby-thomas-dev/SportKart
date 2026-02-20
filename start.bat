@echo off
echo Starting SportKart Application...
echo.

REM Check if backend is running
echo Checking backend...
cd backend
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing backend dependencies...
pip install -q django djangorestframework django-cors-headers pillow

echo Running migrations...
python manage.py migrate

echo Starting Django development server...
start cmd /k "python manage.py runserver"

cd ..

REM Check if frontend dependencies are installed
echo.
echo Checking frontend...
cd frontend
if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
)

echo Starting React development server...
start cmd /k "npm run dev"

cd ..

echo.
echo ========================================
echo SportKart is starting...
echo.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo Admin: http://localhost:8000/admin
echo.
echo Accounts Routes:
echo   - Login: http://localhost:5173/login
echo   - Register: http://localhost:5173/register
echo   - Profile: http://localhost:5173/profile
echo ========================================
echo.
pause
