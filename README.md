# TrendHive - Modern Full-Stack E-Commerce Platform

TrendHive is a high-performance, full-stack, responsive e-commerce web application featuring a stunning storefront, a rich customer portal, and a secure admin dashboard. It is engineered with a modern React frontend and a robust Node.js/Express backend backed by SQLite and Docker containerization.

---

## 🚀 Key Features

### 🛍️ Customer Storefront & Portal
* **Interactive Catalog & Search**: Advanced search, tag filtering, category navigation, and a quick-view modal.
* **Shopping Cart & Wishlist**: Persistent cart management (add, remove, quantity update) and wishlist tracking.
* **Loyalty Points System**: Customers earn points (10 points per ₹100 spent) automatically upon checkout and receive registration bonuses.
* **Checkout Integration**: Implemented mockup checkouts for Stripe, Razorpay, and Cash on Delivery (COD).
* **In-App Notifications**: Alerts for order placements, cancellations, and loyalty points updates.
* **Interactive Mini-Games**: Feature pages like a custom Scratch Card Game to engage users and win rewards.

### 🛡️ Secure Admin Portal
* **Dashboard Analytics**: Real-time sales statistics, active catalog counts, coupon metrics, recent order lists, and customer registration stats.
* **Product Catalog CRUD**: Full interface to add, edit, delete, and bulk upload products.
* **Order Management**: Track customer orders, change statuses (Processing, Shipped, Cancelled), and process returns.
* **Coupon & ROI Trackers**: Manage promotional coupons and automatically calculate discounts, generated revenue, and total ROI.
* **Announcement Controls**: Control store banners, active schedules, and links.
* **Security Controls**: Ban/unban users and restrict malicious actions.

---

## 🔒 Advanced Security Implementations

* **SMTP OTP Authentication**: Customer registration and admin password resets require a secure, 6-digit OTP code sent using a real Gmail SMTP transport. If SMTP variables are missing, the system gracefully logs simulated emails to the server console.
* **Skip OTP Verification Access**: When performing password resets, administrators who complete the OTP verification step can select a centered "Skip" button to log in directly to the dashboard without being forced to change their credentials.
* **Admin Back/Forward Navigation Guard**: 
  * Prevents session hijacking during browser navigation.
  * Navigating back from `/admin` to any storefront pages immediately destroys the admin session. Clicking "Forward" afterward redirects to `/admin/login` instead of exposing the admin panel.
  * Implemented using tab-specific `sessionStorage` tracking, ensuring that opening the storefront in a new tab does **not** close your active session on your primary admin tab.

---

## 🛠️ Technology Stack

| Layer | Technology | Key Libraries / Features |
| :--- | :--- | :--- |
| **Frontend** | React 19 (Vite) | TailwindCSS, Custom Vanilla CSS, React Router v7, Lucide Icons, React Hot Toast |
| **Backend** | Node.js + Express.js | Sequelize ORM, Nodemailer, BcryptJS, JWT, CORS |
| **Database** | SQLite | Server-embedded persistence stored in local container volume (`/app/data`) |
| **DevOps** | Docker | Docker Compose configuration building Nginx-hosted frontend & Node backend |

---

## 📂 Project Directory Structure

```
e-commerce/
├── E-commerce/                  # React Frontend Project
│   ├── src/
│   │   ├── components/          # Reusable components (storefront & admin layouts)
│   │   ├── context/             # React Contexts (Shop, AdminAuth, Theme)
│   │   ├── pages/               # Page Views (Storefront Home, AdminDashboard, etc.)
│   │   ├── App.jsx              # Main App entry point & Routing
│   │   └── index.css            # Stylesheets & CSS Design Tokens
│   ├── Dockerfile               # Frontend Docker builder
│   └── package.json             # Frontend package definitions
├── server/                      # Node.js Express Backend
│   ├── config/                  # Database initialization config
│   ├── models/                  # Sequelize Database Models (User, Order, Product, etc.)
│   ├── routes/                  # Express routing endpoints (api.js)
│   ├── services/                # Nodemailer email SMTP service
│   ├── Dockerfile               # Backend Docker configuration
│   └── package.json             # Backend package definitions
├── docker-compose.yml           # Multi-container local deployment coordinator
└── .env                         # Root Environment Config (Git Ignored)
```

---

## ⚙️ Setting Up & Running Locally

### 1. Setup Environment Variables
Create a `.env` file in the root directory. You can copy the template from `.env.example`:

```bash
# Frontend
VITE_GOOGLE_CLIENT_ID=your-google-client-id
VITE_RAZORPAY_KEY_ID=your-razorpay-key
VITE_STRIPE_PUBLISHABLE_KEY=your-stripe-key
VITE_API_URL=http://localhost:5000/api

# Backend SMTP (Gmail App Password)
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
```

### 2. Run with Docker Compose
Start the frontend and backend services in detached mode:
```bash
docker compose up -d --build
```

Access the applications locally:
* **Customer Storefront**: [http://localhost:8080](http://localhost:8080)
* **Admin Portal**: [http://localhost:8080/admin/login](http://localhost:8080/admin/login)
* **Backend API Endpoints**: [http://localhost:5000/api](http://localhost:5000/api)

### 3. Default Admin Credentials
* **Email**: `admin@trendhive.com` (or any verified Gmail address submitted via OTP reset)
* **Password**: `Yas@1420`
