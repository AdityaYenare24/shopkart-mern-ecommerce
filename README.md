# 🛒 ShopKart — MERN E-Commerce Platform

A full-stack e-commerce application built with MongoDB, Express, React, and Node.js, featuring Razorpay payment integration.

---

## ✨ Features

- **User Authentication** — JWT-based register/login, protected routes, role-based access
- **Product Listing** — Search, filter by category, sort, pagination, product reviews
- **Shopping Cart** — Persistent localStorage cart with quantity management
- **Razorpay Payments** — Full payment flow: create order → checkout → verify signature
- **Order Management** — Order history, detailed tracking, admin status updates
- **Admin Panel** — Add/edit/delete products, manage & update order statuses

---

## 🗂 Project Structure

```
ecommerce/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema with bcrypt hashing
│   │   ├── Product.js       # Product schema with reviews
│   │   └── Order.js         # Order schema with payment result
│   ├── routes/
│   │   ├── auth.js          # Register, login, profile
│   │   ├── products.js      # CRUD + reviews
│   │   ├── orders.js        # Create, fetch, update orders
│   │   └── payment.js       # Razorpay create-order & verify
│   ├── middleware/
│   │   └── auth.js          # JWT protect + admin guard
│   ├── server.js            # Express app entry point
│   ├── seed.js              # Database seeder
│   └── .env.example         # Environment variables template
│
└── frontend/
    └── src/
        ├── context/
        │   ├── AuthContext.jsx   # Auth state + login/register/logout
        │   └── CartContext.jsx   # Cart state + pricing calculation
        ├── pages/
        │   ├── Home.jsx          # Hero, categories, featured products
        │   ├── Products.jsx      # Listing with filters & pagination
        │   ├── ProductDetail.jsx # Detail view + reviews
        │   ├── Cart.jsx          # Cart management
        │   ├── Checkout.jsx      # Address form + Razorpay integration
        │   ├── Orders.jsx        # Order history + detail view
        │   ├── Profile.jsx       # Edit profile & address
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   └── Admin.jsx         # Product & order management
        ├── components/
        │   ├── Navbar.jsx
        │   └── ProductCard.jsx
        └── utils/
            └── api.js            # Axios instance with auth header
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Razorpay account

### 1. Clone & Install

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Fill in your .env values

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_super_secret_key_change_this
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret
CLIENT_URL=http://localhost:5173
```

> 🔑 Get Razorpay keys at: https://dashboard.razorpay.com/app/keys

### 3. Seed Database (Optional)

```bash
cd backend
node seed.js
```

This creates:
- **Admin:** admin@shopkart.com / admin123
- **User:** user@shopkart.com / user123
- 30 sample products

### 4. Run Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev     # Runs on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm run dev     # Runs on http://localhost:5173
```

---

## 💳 Razorpay Payment Flow

```
User clicks "Pay" 
  → Backend creates Razorpay order (POST /api/payment/create-order)
  → Frontend opens Razorpay checkout modal
  → User pays (UPI/Card/NetBanking/Wallet)
  → Razorpay calls handler with payment IDs
  → Frontend verifies signature (POST /api/payment/verify)
  → Backend marks order as paid (PUT /api/orders/:id/pay)
  → User redirected to order detail page
```

> 💡 Use Razorpay test cards: https://razorpay.com/docs/payments/payments/test-card-details/

---

## 🔒 API Endpoints

### Auth
| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/profile | Private |
| PUT | /api/auth/profile | Private |

### Products
| Method | Route | Access |
|--------|-------|--------|
| GET | /api/products | Public |
| GET | /api/products/featured | Public |
| GET | /api/products/:id | Public |
| POST | /api/products | Admin |
| PUT | /api/products/:id | Admin |
| DELETE | /api/products/:id | Admin |
| POST | /api/products/:id/reviews | Private |

### Orders
| Method | Route | Access |
|--------|-------|--------|
| POST | /api/orders | Private |
| GET | /api/orders/myorders | Private |
| GET | /api/orders | Admin |
| GET | /api/orders/:id | Private |
| PUT | /api/orders/:id/pay | Private |
| PUT | /api/orders/:id/status | Admin |

### Payment
| Method | Route | Access |
|--------|-------|--------|
| POST | /api/payment/create-order | Private |
| POST | /api/payment/verify | Private |
| GET | /api/payment/key | Private |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Payments | Razorpay |
| State | Context API + localStorage |
| Styling | CSS-in-JS (inline styles) + CSS variables |

---

## 🎨 Design System

- **Dark theme** with CSS variables
- **Fonts:** Syne (display) + DM Sans (body)
- **Accent:** `#ff6b35` (vibrant orange)
- **Responsive** grid layouts

---

Made with ❤️ by **Aditya Bhausaheb Yenare**