# 🏃 SportKart - Online Sports Equipment & Accessories Store

## Overview

SportKart is a comprehensive web-based e-commerce platform built with Python Django and React, designed to provide a secure, scalable, and efficient solution for online sales of sports equipment and accessories. This implementation includes a complete authentication system with login and register pages.

## ✨ Features Implemented

### 🔐 Authentication System

#### User Registration
- Email validation and uniqueness check
- Username availability verification
- Strong password requirements
- Automatic user profile creation
- First and last name support
- Comprehensive error handling
- Real-time form validation

#### User Login
- Secure session management
- Remember me functionality
- Invalid credential detection
- Persistent sessions
- CSRF protection
- Error message display

#### User Profile
- View personal information
- Edit profile details
- Upload profile pictures
- Phone number storage
- Address information
- Location details (city, state, country)
- Date of birth tracking
- Profile creation and modification timestamps

### 🎨 Frontend Features

- **Modern Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Validation**: Client-side form validation with immediate feedback
- **Error Handling**: Clear, user-friendly error messages
- **Loading States**: Visual feedback during API calls
- **Beautiful UI**: Modern gradient design with Bootstrap integration
- **Smooth Navigation**: React Router for seamless page transitions
- **API Integration**: Axios for API communication
- **CORS Support**: Cross-origin requests configured

### 🔧 Backend Features

- **RESTful API**: Complete API endpoints for authentication
- **Session Management**: Django's built-in session handling
- **Database Models**: Extensible user profile model
- **Admin Interface**: Django admin for user management
- **Input Validation**: Comprehensive form validation
- **Security**: CSRF protection, password hashing, validation
- **Error Responses**: Proper HTTP status codes and error messages

## 📁 Project Structure

```
sportkart/
├── backend/
│   ├── accounts/                      # Authentication app
│   │   ├── migrations/
│   │   ├── templates/accounts/        # HTML templates
│   │   │   ├── base.html
│   │   │   ├── login.html
│   │   │   ├── register.html
│   │   │   └── profile.html
│   │   ├── __init__.py
│   │   ├── admin.py                   # Admin configuration
│   │   ├── apps.py
│   │   ├── forms.py                   # Django forms
│   │   ├── models.py                  # Database models
│   │   ├── urls.py                    # URL routing
│   │   └── views.py                   # View logic
│   ├── backend/                       # Django project settings
│   │   ├── __init__.py
│   │   ├── asgi.py
│   │   ├── settings.py                # Django settings
│   │   ├── urls.py                    # Main URL config
│   │   └── wsgi.py
│   ├── manage.py                      # Django management
│   ├── requirements.txt               # Python dependencies
│   └── db.sqlite3                     # Database (auto-created)
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx              # Login component
│   │   │   ├── Register.jsx           # Register component
│   │   │   ├── Profile.jsx            # Profile component
│   │   │   └── Auth.css               # Auth styling
│   │   ├── assets/                    # Static assets
│   │   ├── App.jsx                    # Main App component
│   │   ├── App.css                    # App styling
│   │   ├── index.css                  # Global styles
│   │   ├── main.jsx                   # Entry point
│   │   └── vite.svg
│   ├── public/                        # Public assets
│   ├── index.html                     # HTML template
│   ├── package.json                   # Dependencies
│   ├── vite.config.js                 # Vite config
│   └── eslint.config.js               # ESLint config
│
├── AUTH_SETUP_GUIDE.md                # Detailed setup guide
├── SETUP_CHECKLIST.md                 # Installation checklist
├── QUICK_REFERENCE.md                 # Command reference
├── IMPLEMENTATION_SUMMARY.md           # What was created
├── start.bat                          # Windows startup script
├── start.sh                           # Linux/Mac startup script
└── README.md                          # This file
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+ (for backend)
- Node.js 16+ and npm (for frontend)
- Git (optional)

### Backend Setup (5 minutes)

```bash
# 1. Navigate to backend directory
cd backend

# 2. Create virtual environment
python -m venv venv

# 3. Activate virtual environment
# Windows:
venv\Scripts\activate.bat
# Linux/Mac:
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt
# OR
pip install django djangorestframework django-cors-headers pillow

# 5. Run migrations
python manage.py makemigrations
python manage.py migrate

# 6. Create superuser (optional - for admin access)
python manage.py createsuperuser

# 7. Start development server
python manage.py runserver
```

The backend will be running at: `http://localhost:8000`

### Frontend Setup (5 minutes)

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

The frontend will be running at: `http://localhost:5173`

### Access the Application

- **Home Page**: http://localhost:5173/
- **Register**: http://localhost:5173/register
- **Login**: http://localhost:5173/login
- **Profile**: http://localhost:5173/profile
- **Admin Panel**: http://localhost:8000/admin

## 🔑 API Endpoints

### Authentication Endpoints

```
POST /accounts/api/register/
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "password1": "SecurePass123",
  "password2": "SecurePass123"
}
```

```
POST /accounts/api/login/
Content-Type: application/json

{
  "username": "john_doe",
  "password": "SecurePass123"
}

Response:
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

```
POST /accounts/api/logout/
Response:
{
  "message": "Logout successful"
}
```

```
GET /accounts/api/user/
Response:
{
  "user": {...},
  "profile": {...}
}
```

## 🧪 Testing

### Test User Registration

1. Go to http://localhost:5173/register
2. Fill in the form:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `TestPass123`
   - Confirm Password: `TestPass123`
3. Click "Create Account"
4. You should be redirected to login page

### Test User Login

1. Go to http://localhost:5173/login
2. Enter credentials from registration
3. Click "Login"
4. You should see your username in the navbar

### Test Admin Panel

1. Go to http://localhost:8000/admin
2. Login with superuser credentials (created in setup)
3. View and manage users and profiles

## 📚 Documentation Files

- **AUTH_SETUP_GUIDE.md** - Comprehensive setup guide with features and usage
- **SETUP_CHECKLIST.md** - Step-by-step installation and testing checklist
- **QUICK_REFERENCE.md** - Commands, API examples, and troubleshooting
- **IMPLEMENTATION_SUMMARY.md** - Summary of what was created
- **requirements.txt** - Python package requirements

## 🔐 Security Features

- **Password Hashing**: Uses PBKDF2 algorithm
- **CSRF Protection**: Django CSRF tokens
- **Session Management**: Secure cookie-based sessions
- **Input Validation**: Both client and server-side
- **CORS Configuration**: Restricted cross-origin requests
- **Email Validation**: Prevents duplicate emails
- **Username Uniqueness**: Ensures unique usernames

## 📦 Technology Stack

### Backend
- **Django 6.0.1** - Web framework
- **Django REST Framework 3.14** - API development
- **django-cors-headers 4.3** - CORS support
- **Pillow 10.1** - Image processing

### Frontend
- **React 19.2** - UI library
- **React Router 6.20** - Navigation
- **Axios 1.6** - HTTP client
- **Vite 7.2** - Build tool
- **Bootstrap 5** - CSS framework

## 🛠️ Development

### Running Both Servers

**Option 1: Manual (Two Terminal Windows)**

Terminal 1:
```bash
cd backend
venv\Scripts\activate  # Windows
python manage.py runserver
```

Terminal 2:
```bash
cd frontend
npm run dev
```

**Option 2: Using Startup Scripts**

Windows:
```bash
start.bat
```

Linux/Mac:
```bash
./start.sh
```

### Code Organization

**Backend:**
- Models in `accounts/models.py`
- Forms in `accounts/forms.py`
- Views in `accounts/views.py`
- URLs in `accounts/urls.py`

**Frontend:**
- Pages in `frontend/src/pages/`
- Styling in `frontend/src/pages/Auth.css`
- Routing in `frontend/src/App.jsx`

## 🐛 Troubleshooting

### CORS Error
**Problem**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**:
1. Check `CORS_ALLOWED_ORIGINS` in `backend/settings.py`
2. Ensure your frontend URL is listed
3. Restart backend server

### Port in Use
**Problem**: `Address already in use`

**Solution**:
```bash
# Django - use different port
python manage.py runserver 8001

# React - automatic port change
npm run dev
```

### Database Error
**Problem**: `table doesn't exist`

**Solution**:
```bash
python manage.py migrate
```

### Dependencies Not Installed
**Problem**: `ModuleNotFoundError` or `npm ERR!`

**Solution**:
```bash
# Backend
pip install -r requirements.txt

# Frontend
npm install
```

## 📈 Next Steps

### Immediate
1. ✅ Test complete authentication flow
2. Create password reset functionality
3. Add email verification

### Short Term
1. Implement product catalog
2. Create shopping cart system
3. Add search and filtering

### Medium Term
1. Implement checkout process
2. Integrate payment gateway
3. Create order tracking

### Long Term
1. Build admin dashboard
2. Implement user reviews
3. Add recommendation system
4. Deploy to production

## 📝 Environment Variables

Create a `.env` file in the project root (optional):

```
# Backend
DEBUG=True
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=localhost,127.0.0.1

# Frontend
VITE_API_URL=http://localhost:8000
```

## 🤝 Contributing

To contribute to SportKart:

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 📞 Support

For issues or questions:

1. Check the documentation files
2. Review the QUICK_REFERENCE.md for common issues
3. Check Django and React documentation
4. Open an issue on GitHub

## 🎯 Roadmap

### Version 1.0 (Current)
- ✅ User Authentication (Login/Register)
- ✅ User Profiles
- ✅ Admin Interface

### Version 1.1 (Planned)
- Password Reset
- Email Verification
- OAuth Integration

### Version 2.0 (Future)
- Product Catalog
- Shopping Cart
- Payment Processing
- Order Tracking

---

**Version**: 1.0  
**Last Updated**: January 23, 2026  
**Status**: ✅ Ready for Use

Happy coding! 🚀
