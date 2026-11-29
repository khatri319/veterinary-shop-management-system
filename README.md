# Veterinary Shop Management System

A full-stack web-based **Veterinary Shop Management System** designed for small and medium-sized veterinary shops to replace manual paper/notebook record keeping with a clean, organized digital workflow for managing medicines, stock, sales, billing, and low-stock warnings.

**Academic Information**
- **Project Type:** Second Year Project (SYP) — 2026–2027
- **Student:** Bhisma Narayan Khatri (College ID: `25038637` | University ID: `np05cp4s260051`)
- **Supervisor:** Pratik Mishra
- **Institution:** Itahari International College (London Metropolitan University)

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js (Vite), Tailwind CSS, React Router, Axios |
| **Backend** | Node.js, Express.js, JWT, bcryptjs, express-validator |
| **Database** | MySQL 8.x (`mysql2/promise`) |
| **Version Control** | Git & GitHub |

---

## MVP Features

1. **Authentication & Authorization**
   - User registration, login (username or email), logout (token revocation), and password change
   - Role-Based Access Control (RBAC): **Shop Owner** (`shop_owner`) and **Shop Staff** (`shop_staff`)
2. **Medicine Management**
   - Add, view, update, and delete veterinary medicines (Shop Owner)
   - Fast search by medicine name (Shop Owner & Shop Staff)
3. **Stock Management**
   - Real-time available stock tracking and restock/adjustment logs (`stock_movements`)
   - **Low-Stock Warnings** when `quantity <= min_stock_level`
4. **Sales & Digital Billing**
   - Multi-item sales recording with **automatic price calculation** (`Total Price = Quantity × Unit Price`)
   - **Automatic atomic stock deduction** inside MySQL transactions
   - Instant **Basic Digital Bill** view and print support

### Scope Boundaries (Excluded from Initial MVP)
To keep the SYP focused and achievable, the initial MVP intentionally excludes: online payment gateways, online ordering, supplier management, advanced analytics reports, multi-branch management, delivery tracking, AI/ML, and IoT sensors.

---

## Project Structure

```text
veterinary-shop-management-system/
├── .env.example
├── .gitignore
├── README.md
├── database/
│   ├── schema.sql
│   └── seed.sql
├── backend/
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   └── db.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   └── errorMiddleware.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── userController.js
│       │   ├── medicineController.js
│       │   ├── stockController.js
│       │   └── saleController.js
│       └── routes/
│           ├── authRoutes.js
│           ├── userRoutes.js
│           ├── medicineRoutes.js
│           ├── stockRoutes.js
│           └── saleRoutes.js
└── frontend/
    ├── package.json
    ├── index.html
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── context/
        │   └── AuthContext.jsx
        ├── services/
        │   └── api.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   └── LowStockBanner.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── DashboardPage.jsx
            ├── MedicinesPage.jsx
            ├── StockPage.jsx
            ├── SalesPage.jsx
            ├── BillPage.jsx
            ├── UsersPage.jsx
            └── ChangePasswordPage.jsx
```

---

## Local Setup Instructions

### 1. Database Setup (MySQL)
1. Ensure MySQL 8.0+ is running locally.
2. Run the schema and sample medicine seed script:
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p < database/seed.sql
   ```

### 2. Backend Setup (Node.js + Express.js)
1. Copy `.env.example` to `backend/.env` and fill in your local MySQL credentials and a strong `JWT_SECRET`:
   ```bash
   cp .env.example backend/.env
   ```
2. Install dependencies and start the server:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   The API will run at `http://localhost:5000`.

### 3. Frontend Setup (React + Tailwind CSS)
1. Install dependencies and start the Vite development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The web app will run at `http://localhost:5173`.

---

## Security Notes
- **Never commit `.env` files** or real database credentials to Git.
- Passwords are hashed using `bcryptjs` (salt rounds = 12) and never stored or returned in plain text.
- Protected endpoints enforce JWT verification and server-side RBAC checks (`shop_owner` vs `shop_staff`).
