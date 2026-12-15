# KANSO — Full Stack E-Commerce Platform

A production-ready, editorial full-stack e-commerce storefront and RESTful API built with **Python 3.13+**, **Django REST Framework**, **React 19**, **Tailwind CSS v4**, **Neon PostgreSQL**, **JWT Authentication**, and **Docker**.

Designed with an intentional, minimalist editorial aesthetic (**Kanso & Co.**) and clean modular architecture separating domain services, atomic order processing, and interactive client-side state.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Core Features](#core-features)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Local Setup & Installation](#local-setup--installation)
- [Docker Setup](#docker-setup)
- [Deployment (Render + Netlify + Neon)](#deployment-render--netlify--neon)

---

## Architecture Overview

```text
React 19 + Vite (Netlify)
       │
       ▼  Axios (with Silent JWT Refresh Interceptor)
Django REST Framework (Render / Gunicorn + WhiteNoise)
       │
       ▼  Modular Business Logic & Atomic Transactions
Django ORM
       │
       ▼
Neon Serverless PostgreSQL
```

---

## Tech Stack

### Backend
- **Framework:** Python 3.13+, Django, Django REST Framework (DRF)
- **Authentication:** SimpleJWT (Access & Refresh Tokens, Token Rotation & Blacklisting, Role-Based Access Control)
- **Database:** PostgreSQL (Neon Serverless via `dj-database-url` & `psycopg`)
- **Filtering & Docs:** `django-filter`, `drf-spectacular` (OpenAPI 3.0 / Swagger UI)
- **Production & Media:** Gunicorn, WhiteNoise, Pillow, `django-cors-headers`

### Frontend
- **Core:** React 19, Vite, React Router v7
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide React Icons, React Hot Toast
- **Forms & Networking:** React Hook Form, Axios (auto-token injection & 401 refresh), React Context API (`AuthContext` & `StoreContext`)

### DevOps & Hosting
- **Containerization:** Docker, Docker Compose, Nginx
- **Cloud Deployment:** Render (Backend), Netlify (Frontend), Neon (PostgreSQL)

---

## Core Features

### 1. Authentication & User Management
- Email-based registration and login with JWT access/refresh tokens
- Token rotation and server-side blacklisting on logout
- Email verification link generation (`uid` + cryptographic token)
- Forgot password and reset password workflow
- Role-based authorization (`CUSTOMER` and `ADMIN`)
- User profile management with avatar image upload, default shipping address, and password change

### 2. Catalog, Discovery & Reviews
- Category management and product CRUD with multi-image galleries
- Full-text search across product names, brands, descriptions, and categories
- Multi-parameter filtering (`category`, `min_price`, `max_price`, `in_stock`, `is_featured`, `brand`)
- Dynamic sorting (newest, price ascending/descending, alphabetical) and pagination
- Verified customer reviews with 1–5 star ratings, average rating calculation, and owner edit/delete controls

### 3. Shopping Cart, Wishlist & Orders
- Real-time slide-over shopping bag drawer and dedicated Cart page with free-shipping progress bar
- One-click Wishlist toggle synced across product cards and dedicated Wishlist page
- Transactional checkout (`transaction.atomic` + `select_for_update`) preventing overselling race conditions
- Order history with status tracking (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`)
- Customer order cancellation with automatic inventory stock restoration

### 4. Payments & Admin Dashboard
- Sandbox payment gateway simulator and Razorpay-compatible signature verification flow
- Cash on Delivery (COD) support
- Customized Django Admin interface with inline product image galleries, inline order items, quick stock/price editing, and payment audit logs

---

## Project Structure

```text
ecommerce-store/
├── backend/
│   ├── apps/
│   │   ├── authentication/     # Register, login, logout, refresh, email verify, password reset
│   │   ├── cart/               # Cart & CartItem models and endpoints
│   │   ├── categories/         # Category CRUD & slug lookup
│   │   ├── core/               # Base TimeStampedModel, RBAC permissions, exception handler, seed_store command
│   │   ├── orders/             # Transactional Order & OrderItem processing + cancellation
│   │   ├── payments/           # Payment order creation, verification & failure logging
│   │   ├── products/           # Product, ProductImage, filters, featured endpoint
│   │   ├── reviews/            # Rating & review CRUD with owner permissions
│   │   ├── users/              # Custom email-based User model, profile & avatar endpoints
│   │   └── wishlist/           # Wishlist list, toggle & remove endpoints
│   ├── config/
│   │   ├── settings.py         # Production-ready Django configuration
│   │   ├── urls.py             # Root API & Swagger documentation routes
│   │   └── wsgi.py
│   ├── build.sh                # Render build script
│   ├── Dockerfile              # Backend production container
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── _redirects          # Netlify SPA fallback routing
│   ├── src/
│   │   ├── components/         # Navbar, CartDrawer, ProductCard, Footer
│   │   ├── context/            # AuthContext, StoreContext
│   │   ├── layouts/            # MainLayout
│   │   ├── pages/              # Home, Products, ProductDetails, Cart, Wishlist, Checkout, Orders, Profile, Auth, About, Contact
│   │   ├── services/           # Axios client with JWT refresh interceptor
│   │   ├── utils/              # INR currency & date formatters
│   │   ├── App.jsx
│   │   └── index.css           # Editorial Tailwind v4 theme tokens
│   ├── Dockerfile              # Multi-stage Vite + Nginx container
│   ├── netlify.toml            # Netlify build & redirect rules
│   ├── package.json
│   └── .env.example
├── docker-compose.yml
├── render.yaml
└── README.md
```

---

## API Endpoints

Interactive Swagger API documentation is available at `/api/docs/` when running the backend server.

| Module | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/api/health/` | Service health check |
| **Auth** | `POST` | `/api/auth/register/` | Register new customer account |
| **Auth** | `POST` | `/api/auth/login/` | Obtain JWT access & refresh tokens |
| **Auth** | `POST` | `/api/auth/logout/` | Blacklist refresh token |
| **Auth** | `POST` | `/api/auth/refresh/` | Rotate access token |
| **Auth** | `GET` | `/api/auth/verify-email/` | Verify account email via token |
| **Auth** | `POST` | `/api/auth/forgot-password/` | Request password reset email |
| **Auth** | `POST` | `/api/auth/reset-password/` | Set new password using token |
| **Users** | `GET / PATCH` | `/api/users/profile/` | Retrieve or update user profile & avatar |
| **Users** | `POST` | `/api/users/change-password/` | Update authenticated user password |
| **Categories** | `GET / POST` | `/api/categories/` | List or create categories (Admin write) |
| **Products** | `GET / POST` | `/api/products/` | Paginated, filtered & searchable product catalog |
| **Products** | `GET` | `/api/products/featured/` | Retrieve featured storefront items |
| **Products** | `GET / PATCH / DELETE` | `/api/products/<slug>/` | Product detail & Admin management |
| **Cart** | `GET` | `/api/cart/` | Retrieve current user's cart |
| **Cart** | `POST` | `/api/cart/add/` | Add product to cart |
| **Cart** | `PATCH / DELETE` | `/api/cart/items/<item_id>/` | Update quantity or remove cart item |
| **Wishlist** | `GET` | `/api/wishlist/` | List saved wishlist items |
| **Wishlist** | `POST` | `/api/wishlist/toggle/` | Add or remove product from wishlist |
| **Orders** | `GET / POST` | `/api/orders/` | List user orders or create order from cart |
| **Orders** | `GET` | `/api/orders/<order_number>/` | Retrieve single order details |
| **Orders** | `POST` | `/api/orders/<order_number>/cancel/` | Cancel order and restore product stock |
| **Payments** | `POST` | `/api/payments/create-order/` | Initialize payment order |
| **Payments** | `POST` | `/api/payments/verify/` | Verify payment & mark order confirmed |
| **Payments** | `POST` | `/api/payments/failure/` | Record failed payment attempt |
| **Reviews** | `GET / POST / PATCH / DELETE` | `/api/reviews/` | Product ratings and customer reviews |

---

## Local Setup & Installation

### Prerequisites
- Python 3.13+
- Node.js 20+
- A free [Neon PostgreSQL](https://neon.tech/) database URL

### 1. Backend Setup
```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env` based on `backend/.env.example`:
```env
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgresql://user:password@ep-your-host.neon.tech/neondb?sslmode=require
RAZORPAY_KEY_ID=demo
RAZORPAY_KEY_SECRET=demo_secret
```

Run database migrations, seed sample products, and start the server:
```bash
python manage.py migrate
python manage.py seed_store
python manage.py createsuperuser
python manage.py runserver
```
- Backend API: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/api/docs/`
- Django Admin: `http://127.0.0.1:8000/admin/`

### 2. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
```

Create `frontend/.env` based on `frontend/.env.example`:
```env
VITE_API_URL=[http://127.0.0.1:8000/api](http://127.0.0.1:8000/api)
```

Start the Vite development server:
```bash
npm run dev
```
- Storefront UI: `http://localhost:5173`

---

## Docker Setup

To run both the backend and frontend containers locally using Docker Compose:

```bash
docker compose up --build
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`

---

## Deployment (Render + Netlify + Neon)

1. **Database (Neon):** Create a project on Neon PostgreSQL and copy the connection string (`?sslmode=require`).
2. **Backend (Render):**
   - Create a **Web Service** connected to your GitHub repo with **Root Directory** set to `backend`.
   - **Build Command:** `chmod +x build.sh && ./build.sh`
   - **Start Command:** `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`
   - Add environment variables (`SECRET_KEY`, `DEBUG=False`, `DATABASE_URL`, `ALLOWED_HOSTS=.onrender.com`, `CORS_ALLOWED_ORIGINS`, `FRONTEND_URL`, `RAZORPAY_KEY_ID=demo`, `RAZORPAY_KEY_SECRET=demo_secret`).
3. **Frontend (Netlify):**
   - Import the repository with **Base directory** `frontend`, **Build command** `npm run build`, and **Publish directory** `frontend/dist`.
   - Set `VITE_API_URL` to your Render backend URL ending in `/api` (e.g., `https://your-service.onrender.com/api`).
   - Update `CORS_ALLOWED_ORIGINS` and `FRONTEND_URL` on Render with your live Netlify URL.