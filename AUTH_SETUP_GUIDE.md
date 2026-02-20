# SportKart - Authentication System Setup Guide

This guide provides complete instructions for setting up the login and register pages for the SportKart e-commerce platform.

## Project Structure

```
sportkart/
├── backend/
│   ├── accounts/
│   │   ├── migrations/
│   │   ├── templates/accounts/
│   │   │   ├── base.html
│   │   │   ├── login.html
│   │   │   ├── register.html
│   │   │   └── profile.html
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── forms.py
│   │   ├── models.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   └── __init__.py
│   ├── backend/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   └── manage.py
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Profile.jsx
    │   │   └── Auth.css
    │   ├── App.jsx
    │   ├── App.css
    │   └── main.jsx
    └── package.json
```

## Backend Setup

### 1. Install Required Packages

```bash
cd backend
pip install django djangorestframework django-cors-headers pillow
```

### 2. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 3. Create a Superuser (Admin)

```bash
python manage.py createsuperuser
```

### 4. Run the Development Server

```bash
python manage.py runserver
```

The backend will be available at `http://localhost:8000`

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Run the Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Features Implemented

### Backend (Django)

#### Models
- **UserProfile**: Extended user profile with additional fields:
  - Phone number
  - Address (street, city, state, postal code, country)
  - Date of birth
  - Profile picture
  - Timestamps (created_at, updated_at)

#### Forms
- **RegisterForm**: Custom registration form with:
  - Email uniqueness validation
  - Username uniqueness validation
  - Password confirmation
  - Automatic UserProfile creation

- **CustomAuthenticationForm**: Login form with custom styling

- **UserProfileForm**: Profile update form

#### Views
- **register**: User registration (template + API)
- **login_view**: User login (template + API)
- **logout_view**: User logout
- **profile**: User profile view and update
- **API endpoints**: `/accounts/api/register/`, `/accounts/api/login/`, `/accounts/api/logout/`, `/accounts/api/user/`

#### Admin Interface
- User management
- UserProfile management with filters and search

### Frontend (React)

#### Pages
1. **Login Page** (`/login`)
   - Username/password input
   - Remember me checkbox
   - Error handling
   - Forgot password link
   - Link to register page

2. **Register Page** (`/register`)
   - Username input
   - Email input
   - First/Last name input
   - Password with confirmation
   - Password requirements display
   - Form validation
   - Error handling

3. **Profile Page** (`/profile`)
   - View user information
   - Edit profile details
   - Upload profile picture

4. **Home Page** (`/`)
   - Welcome message
   - Quick links to login/register

#### Features
- Form validation
- Error handling
- Loading states
- Responsive design
- Bootstrap-based styling
- CORS configuration for API communication

## Usage

### User Registration

1. Navigate to `http://localhost:5173/register`
2. Fill in the registration form
3. Click "Create Account"
4. You'll be redirected to login page upon successful registration

### User Login

1. Navigate to `http://localhost:5173/login`
2. Enter username and password
3. Click "Login"
4. You'll be redirected to home page upon successful login

### View Profile

1. Click on your username in the navbar (when logged in)
2. Or navigate to `http://localhost:5173/profile`
3. View and edit your profile information

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/accounts/api/register/` | Register new user |
| POST | `/accounts/api/login/` | Login user |
| POST | `/accounts/api/logout/` | Logout user |
| GET | `/accounts/api/user/` | Get current user details |

### Template Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/accounts/register/` | Register page |
| GET/POST | `/accounts/login/` | Login page |
| GET | `/accounts/logout/` | Logout |
| GET/POST | `/accounts/profile/` | User profile page |

## Testing the System

### Manual Testing

1. **Test Registration**:
   - Register with valid credentials
   - Try duplicate username/email (should fail)
   - Try weak passwords (should fail)
   - Verify email validation

2. **Test Login**:
   - Login with correct credentials
   - Login with incorrect credentials (should fail)
   - Test "Remember me" functionality

3. **Test Profile**:
   - View profile information
   - Update profile fields
   - Upload profile picture

### Using the Admin Panel

1. Navigate to `http://localhost:8000/admin`
2. Login with superuser credentials
3. Manage users and profiles
4. View user activity

## Customization

### Backend Customization

1. **Add more profile fields** in `accounts/models.py`:
```python
class UserProfile(models.Model):
    # Add new fields here
    new_field = models.CharField(max_length=100)
```

2. **Update forms** in `accounts/forms.py` to include new fields

3. **Create migrations**:
```bash
python manage.py makemigrations
python manage.py migrate
```

### Frontend Customization

1. **Update styling** in `src/pages/Auth.css`
2. **Modify API endpoints** in component files (update localhost:8000 if backend URL changes)
3. **Add validation rules** in Login/Register components

## Troubleshooting

### CORS Issues
If you get CORS errors, ensure `CORS_ALLOWED_ORIGINS` in `backend/settings.py` includes your frontend URL.

### Migration Errors
If you get migration errors:
```bash
python manage.py migrate --fake-initial
```

### Port Already in Use
- Django: Change port with `python manage.py runserver 8001`
- React: Change port in `.env` or vite.config.js

### Static Files Not Loading
Make sure to collect static files:
```bash
python manage.py collectstatic
```

## Security Considerations

1. **HTTPS**: Enable HTTPS in production
2. **CSRF Protection**: Django CSRF tokens are implemented
3. **Password Hashing**: Django uses PBKDF2 by default
4. **Session Security**: Configure session settings in production
5. **CORS**: Restrict CORS origins to your domain only

## Next Steps

1. Implement password reset functionality
2. Add email verification for registration
3. Implement OAuth/Social login
4. Add two-factor authentication
5. Implement user dashboard with order history
6. Add product browsing and search
7. Implement shopping cart and checkout

## Support

For issues or questions, refer to:
- Django Documentation: https://docs.djangoproject.com/
- React Documentation: https://react.dev/
- Django REST Framework: https://www.django-rest-framework.org/
