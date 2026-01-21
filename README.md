# Saadya Solution - UPVC Windows Platform

A modern, professional web application for a UPVC windows company with AI chatbot, lead collection, and Stripe payment integration.

## 🚀 Features

- **Product Catalog**: 5 types of UPVC windows (Casement, Sliding, Tilt & Turn, Bay, Sash)
- **AI Chatbot**: GPT-5.2 powered assistant for customer queries
- **Payment Integration**: Optional Stripe deposit payments (£100)
- **Admin Panel**: Secure dashboard to manage products, services, and inquiries
- **Lead Collection**: Comprehensive contact forms with detailed customer information
- **Responsive Design**: Mobile-first professional corporate design

## 🛠 Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MySQL/MariaDB with SQLAlchemy ORM
- **AI**: GPT-5.2 via Emergent LLM integration
- **Payments**: Stripe via emergentintegrations
- **Authentication**: JWT tokens with bcrypt password hashing

### Frontend
- **Framework**: React 18
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/UI
- **Routing**: React Router v6
- **HTTP Client**: Axios

## 📋 Prerequisites

- Python 3.9+
- Node.js 16+
- MySQL/MariaDB 10.3+
- Stripe Account (for payments)
- Emergent LLM Key (for AI chatbot)

## 🔧 Local Setup

### 1. Clone Repository
```bash
git clone https://github.com/Bharathlamani/Saadya_solution.git
cd Saadya_solution
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt

# Configure .env file
DATABASE_URL=mysql+aiomysql://user:password@localhost:3306/glazing_hub
EMERGENT_LLM_KEY=your_key
STRIPE_API_KEY=your_stripe_key
JWT_SECRET=your_secret

# Seed database
python seed_data.py

# Run server
uvicorn server:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install

# Configure .env
REACT_APP_BACKEND_URL=http://localhost:8001

# Run app
npm start
```

## 📱 Key Features

- AI chatbot for customer queries
- Optional payment on quote requests
- Admin dashboard for management
- Responsive design
- Secure authentication

## 📧 Contact

Email: info@saadyasolution.com
Phone: +44 123 456 7890

## 📝 License

Copyright © 2025 Saadya Solution. All rights reserved.
