# SportKart - Quick Reference Commands

## Backend Commands

### Setup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate.bat

# Activate virtual environment (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install django djangorestframework django-cors-headers pillow

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start development server
python manage.py runserver
```

### Database Management
```bash
# Make migrations for all apps
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Reset database (WARNING: Deletes all data)
python manage.py migrate zero

# Show migration status
python manage.py showmigrations

# Squash migrations
python manage.py squashmigrations accounts
```

### Django Shell
```bash
# Enter Django shell
python manage.py shell

# Example commands in shell:
from django.contrib.auth.models import User
from accounts.models import UserProfile

# Create a test user
user = User.objects.create_user('testuser', 'test@example.com', 'password123')

# Create profile for user
profile = UserProfile.objects.create(user=user, phone='+1234567890')

# Query users
users = User.objects.all()

# Filter users
user = User.objects.filter(username='testuser').first()

# Update profile
profile.city = 'New York'
profile.save()

# Delete user
user.delete()
```

### Admin Interface
```bash
# Access Django admin
# URL: http://localhost:8000/admin

# Useful admin operations:
# - Create users
# - Manage user profiles
# - View login history
# - Manage permissions
```

## Frontend Commands

### Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Vite Commands
```bash
# Dev server with HMR
npm run dev

# Build for production
npm run build

# Preview built files
npm run preview
```

## API Endpoints Reference

### Authentication

**Register**
```bash
POST /accounts/api/register/
Content-Type: application/json

{
  "username": "newuser",
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "password1": "securepass123",
  "password2": "securepass123"
}
```

**Login**
```bash
POST /accounts/api/login/
Content-Type: application/json

{
  "username": "newuser",
  "password": "securepass123"
}
```

**Logout**
```bash
POST /accounts/api/logout/
```

**Get Current User**
```bash
GET /accounts/api/user/
```

### Testing with cURL

```bash
# Register
curl -X POST http://localhost:8000/accounts/api/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","password1":"pass123","password2":"pass123"}'

# Login
curl -X POST http://localhost:8000/accounts/api/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"pass123"}'

# Get user
curl -X GET http://localhost:8000/accounts/api/user/ \
  -H "Content-Type: application/json"
```

### Testing with Postman

1. Set up base URL: `http://localhost:8000`
2. For login, enable "Send Cookies" in request settings
3. Include CSRF token in headers for POST requests
4. Set `Content-Type: application/json` for all requests

## URL Routes

### Template Routes
- `http://localhost:5173/` - Home page
- `http://localhost:5173/login` - Login page
- `http://localhost:5173/register` - Register page
- `http://localhost:5173/profile` - User profile page

### API Routes
- `http://localhost:8000/accounts/api/register/` - Register API
- `http://localhost:8000/accounts/api/login/` - Login API
- `http://localhost:8000/accounts/api/logout/` - Logout API
- `http://localhost:8000/accounts/api/user/` - User detail API
- `http://localhost:8000/admin/` - Admin panel

## Debugging

### Django Debugging
```bash
# Enable Django debug toolbar (if installed)
pip install django-debug-toolbar

# Check database queries
from django.db import connection
from django.test.utils import override_settings

@override_settings(DEBUG=True)
def check_queries():
    print(connection.queries)

# View logs
tail -f logs/django.log
```

### React Debugging
```bash
# Chrome DevTools
# F12 or Right-click → Inspect

# React DevTools Browser Extension
# Search for "React Developer Tools" in Chrome Web Store

# Console logging
console.log('Variable:', variable)
console.error('Error:', error)
console.table(data)
```

## Common Issues and Solutions

### CORS Error
**Problem**: `Access to XMLHttpRequest has been blocked by CORS policy`

**Solution**:
1. Check `CORS_ALLOWED_ORIGINS` in `backend/settings.py`
2. Ensure frontend URL is listed
3. Restart backend server

### Migration Error
**Problem**: `django.db.utils.OperationalError: table doesn't exist`

**Solution**:
```bash
python manage.py migrate
# or
python manage.py migrate --fake-initial
```

### Port Already in Use
**Problem**: `Address already in use`

**Solution**:
```bash
# For Django (use different port)
python manage.py runserver 8001

# For React (automatic)
npm run dev
```

### Node Modules Issues
**Problem**: Dependencies not found

**Solution**:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Python Package Issues
**Problem**: Module not found

**Solution**:
```bash
# Ensure virtual environment is activated
pip list  # Check installed packages
pip install <package_name>
```

## Performance Tips

### Backend
- Use `select_related()` for ForeignKey lookups
- Use `prefetch_related()` for reverse relations
- Cache database queries with Redis
- Use pagination for large datasets
- Enable database indexing on frequently filtered fields

### Frontend
- Use code splitting for lazy loading
- Implement caching strategies
- Minimize API requests
- Use debouncing for form inputs
- Optimize images and assets

## Production Deployment Checklist

### Backend
- [ ] Set `DEBUG = False`
- [ ] Change `SECRET_KEY`
- [ ] Update `ALLOWED_HOSTS`
- [ ] Configure production database
- [ ] Set up email backend
- [ ] Enable HTTPS/SSL
- [ ] Configure static files collection
- [ ] Set up logging
- [ ] Configure error monitoring (Sentry)
- [ ] Set up backup strategy

### Frontend
- [ ] Build for production: `npm run build`
- [ ] Configure production API URL
- [ ] Enable service workers
- [ ] Optimize bundle size
- [ ] Set up analytics
- [ ] Configure error monitoring
- [ ] Test in production environment

## Useful Links

- Django Documentation: https://docs.djangoproject.com/
- Django REST Framework: https://www.django-rest-framework.org/
- React Documentation: https://react.dev/
- Vite Documentation: https://vite.dev/
- Bootstrap Documentation: https://getbootstrap.com/

---

**Last Updated**: January 23, 2026
**SportKart Version**: 1.0
