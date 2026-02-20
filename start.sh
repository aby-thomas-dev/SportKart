#!/bin/bash

echo "Starting SportKart Application..."
echo ""

# Check and start backend
echo "Setting up backend..."
cd backend

if [ ! -d venv ]; then
    echo "Creating virtual environment..."
    python -m venv venv
fi

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing backend dependencies..."
pip install -q django djangorestframework django-cors-headers pillow

echo "Running migrations..."
python manage.py migrate

echo "Starting Django development server..."
python manage.py runserver &

cd ..

# Check and start frontend
echo ""
echo "Setting up frontend..."
cd frontend

if [ ! -d node_modules ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

echo "Starting React development server..."
npm run dev &

cd ..

echo ""
echo "========================================"
echo "SportKart is starting..."
echo ""
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:5173"
echo "Admin: http://localhost:8000/admin"
echo ""
echo "Accounts Routes:"
echo "  - Login: http://localhost:5173/login"
echo "  - Register: http://localhost:5173/register"
echo "  - Profile: http://localhost:5173/profile"
echo "========================================"
echo ""

wait
