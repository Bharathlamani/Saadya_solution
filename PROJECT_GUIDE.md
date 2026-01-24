# Saadya Solution - Complete Project Guide

## Project Overview

Saadya Solution is a full-stack UPVC windows e-commerce platform with:
- Modern React frontend with Tailwind CSS
- FastAPI backend with async database
- Real-time chat support
- Admin dashboard
- Payment integration
- Product management system

## Project Structure

### Backend Structure
```
backend/
├── config.py              # Configuration and environment setup
├── database.py            # Database and session management
├── security.py            # JWT and password utilities
├── utils.py              # Helper functions (chatbot, etc.)
├── server.py             # Main FastAPI application
│
├── models/
│   ├── __init__.py
│   ├── schemas.py        # Pydantic request/response models
│   └── orm.py            # SQLAlchemy ORM models
│
├── controllers/
│   ├── __init__.py
│   ├── auth_controller.py
│   ├── product_controller.py
│   ├── service_controller.py
│   ├── inquiry_controller.py
│   ├── chat_controller.py
│   └── payment_controller.py
│
└── routers/
    ├── __init__.py
    ├── auth_router.py
    ├── product_router.py
    ├── service_router.py
    ├── inquiry_router.py
    ├── chat_router.py
    └── payment_router.py
```

### Frontend Structure
```
frontend/
├── STRUCTURE.md          # Detailed structure guide
├── FRONTEND_GUIDE.md     # Development guide
│
└── src/
    ├── styles/
    │   ├── variables.css
    │   ├── global.css
    │   ├── base/
    │   ├── components/
    │   ├── pages/
    │   └── utilities/
    │
    ├── services/
    │   ├── api.js
    │   ├── authService.js
    │   ├── productService.js
    │   ├── serviceService.js
    │   ├── inquiryService.js
    │   ├── chatService.js
    │   ├── paymentService.js
    │   └── index.js
    │
    ├── constants/
    │   └── index.js
    │
    ├── components/
    │   ├── common/
    │   ├── features/
    │   └── ui/
    │
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── ProductsPage.jsx
    │   ├── AdminDashboard.jsx
    │   └── ...
    │
    ├── App.jsx
    └── index.jsx
```

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 16+
- MySQL Server
- Git

### Backend Setup

1. **Navigate to backend**
```bash
cd backend
```

2. **Create virtual environment**
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Configure environment**
Create `.env` file in backend directory:
```env
DATABASE_URL=mysql+aiomysql://user:password@localhost:3306/saadya_db
JWT_SECRET=your-secret-key
CORS_ORIGINS=http://localhost:3000
STRIPE_API_KEY=your-stripe-key
```

5. **Run server**
```bash
python -m uvicorn server:app --reload --host 127.0.0.1 --port 8000
```

Server runs on `http://127.0.0.1:8000`

### Frontend Setup

1. **Navigate to frontend**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
Create `.env` file in frontend directory:
```env
REACT_APP_API_URL=http://127.0.0.1:8000/api
REACT_APP_ENV=development
```

4. **Start development server**
```bash
npm start
```

App runs on `http://localhost:3000`

## API Documentation

### Base URL
```
http://127.0.0.1:8000/api
```

### Authentication Endpoints

#### Register Admin
```
POST /admin/register
{
  "email": "admin@example.com",
  "password": "SecurePass123!",
  "name": "Admin Name"
}
```

#### Login
```
POST /admin/login
{
  "email": "admin@example.com",
  "password": "SecurePass123!"
}
```

### Product Endpoints

#### Get All Products
```
GET /products?category=Casement&featured=true
```

#### Get Single Product
```
GET /products/{product_id}
```

#### Create Product (Admin)
```
POST /products
Authorization: Bearer {token}
{
  "name": "Casement Window",
  "category": "Casement",
  "description": "...",
  "features": [...],
  "price_range": "£450-£850",
  "image_url": "...",
  "is_featured": false
}
```

#### Update Product (Admin)
```
PUT /products/{product_id}
Authorization: Bearer {token}
{...product_data}
```

#### Delete Product (Admin)
```
DELETE /products/{product_id}
Authorization: Bearer {token}
```

### Service Endpoints

#### Get All Services
```
GET /services
```

#### Create/Update/Delete Services
```
POST /services
PUT /services/{service_id}
DELETE /services/{service_id}
```

### Inquiry Endpoints

#### Create Inquiry
```
POST /inquiries
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "07XXXXXXXXX",
  "property_type": "Detached",
  "project_timeline": "3 months",
  "budget_range": "£5000-£10000",
  "message": "I'm interested in...",
  "wants_to_pay_deposit": false
}
```

#### Get All Inquiries (Admin)
```
GET /inquiries
Authorization: Bearer {token}
```

#### Update Inquiry Status (Admin)
```
PUT /inquiries/{inquiry_id}/status
Authorization: Bearer {token}
{
  "status": "quoted"
}
```

### Chat Endpoint

#### Send Message
```
POST /chat
{
  "message": "Tell me about casement windows",
  "session_id": "unique-session-id"
}
```

### Payment Endpoints

#### Create Checkout
```
POST /payment/checkout
{
  "inquiry_id": "inquiry-id",
  "origin_url": "http://localhost:3000"
}
```

#### Check Payment Status
```
GET /payment/status/{session_id}
```

## Key Features

### 1. Backend Features
- ✅ RESTful API with FastAPI
- ✅ Async database operations
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ Chat support system
- ✅ Payment processing
- ✅ Comprehensive error handling
- ✅ CORS middleware
- ✅ PEP-8 compliant code

### 2. Frontend Features
- ✅ Modern React 18
- ✅ Organized component structure
- ✅ CSS-in-folder architecture
- ✅ Service layer for API
- ✅ Centralized constants
- ✅ Responsive design
- ✅ Admin dashboard
- ✅ Real-time chat
- ✅ Payment integration

### 3. Database Features
- ✅ Async MySQL with aiomysql
- ✅ SQLAlchemy ORM
- ✅ Automatic migrations
- ✅ Indexed queries
- ✅ Transaction support

## Database Schema

### Products Table
```sql
- id (PRIMARY KEY)
- name, category, description
- features (JSON), price_range
- image_url, specifications (JSON)
- is_featured, created_at
```

### Services Table
```sql
- id (PRIMARY KEY)
- title, description, icon
- features (JSON), created_at
```

### Inquiries Table
```sql
- id (PRIMARY KEY)
- name, email, phone
- property_type, project_timeline, budget_range
- message, status, payment_status
- payment_session_id, created_at
```

### Chat Messages Table
```sql
- id (PRIMARY KEY)
- session_id, role (user/assistant)
- content, timestamp
```

### Admin Users Table
```sql
- id (PRIMARY KEY)
- email, password_hash, name
- created_at
```

### Payment Transactions Table
```sql
- id (PRIMARY KEY)
- inquiry_id, session_id, amount, currency
- payment_status, status
- transaction_metadata (JSON)
- created_at, updated_at
```

## CSS Architecture

### Variables
All styling uses CSS variables:
```css
/* Colors */
--primary, --secondary, --background, --card, etc.

/* Spacing */
--spacing-xs, --spacing-sm, --spacing-md, etc.

/* Typography */
--font-primary, --font-heading, --font-mono

/* Transitions */
--transition-fast, --transition-base, --transition-slow
```

### Component Styles
Organized by type:
- `components/components.css` - Navbar, cards, buttons, forms
- `pages/pages.css` - Page-specific layouts
- `utilities/utilities.css` - Helper classes

## API Services

### Using Services
```javascript
import { productService } from '@/services';

// Get all products
const products = await productService.getAll({ category: 'Casement' });

// Get single product
const product = await productService.getById('product-id');

// Create product
const newProduct = await productService.create(productData);
```

### Service Methods
- `authService` - Authentication
- `productService` - Products
- `serviceService` - Services
- `inquiryService` - Inquiries
- `chatService` - Chat
- `paymentService` - Payments

## Development Workflow

### Adding a Feature

1. **Backend**
   - Create ORM model in `models/orm.py`
   - Create schema in `models/schemas.py`
   - Create controller in `controllers/`
   - Create router in `routers/`
   - Include router in `server.py`

2. **Frontend**
   - Create service in `services/`
   - Create component in `components/`
   - Create page if needed in `pages/`
   - Add styles to `styles/`
   - Add constants to `constants/`

3. **Testing**
   - Test backend with API client
   - Test frontend UI
   - Test error handling

### Code Standards

**Backend:**
- PEP-8 compliant
- Type hints where possible
- JSDoc-style docstrings
- Error handling in controllers

**Frontend:**
- Follow CSS organization
- Use CSS variables
- Use service methods
- Use constants

## Deployment

### Backend Deployment
1. Set environment variables
2. Configure database URL
3. Run migrations
4. Deploy with gunicorn/uvicorn
5. Configure CORS for frontend URL

### Frontend Deployment
1. Build: `npm run build`
2. Deploy `build/` folder
3. Configure API URL
4. Set up reverse proxy if needed

## Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Change port
python -m uvicorn server:app --port 8001
```

**Database connection error:**
- Check DATABASE_URL format
- Verify MySQL is running
- Check credentials

**CORS errors:**
- Update CORS_ORIGINS in .env
- Check frontend URL matches

### Frontend Issues

**API calls failing:**
- Check backend is running
- Verify API_URL in .env
- Check network tab in DevTools

**Styles not applying:**
- Check global.css import
- Clear browser cache
- Check CSS variable definitions

**Components not rendering:**
- Check imports
- Verify component exists
- Check console for errors

## Resources

### Documentation
- [Backend Structure Guide](./BACKEND_STRUCTURE.md)
- [Frontend Structure Guide](./frontend/STRUCTURE.md)
- [Frontend Development Guide](./frontend/FRONTEND_GUIDE.md)

### Technologies
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [React Documentation](https://react.dev)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org)
- [Tailwind CSS](https://tailwindcss.com)

## Support & Contact

For issues or questions:
1. Check relevant documentation
2. Review code comments
3. Check error messages
4. Review GitHub issues
5. Contact development team

## License

This project is proprietary and confidential.

## Changelog

### Version 1.0.0
- ✅ Initial project setup
- ✅ Backend restructure with PEP-8
- ✅ Frontend reorganization
- ✅ Complete API implementation
- ✅ Admin dashboard
- ✅ Chat support
- ✅ Payment processing
