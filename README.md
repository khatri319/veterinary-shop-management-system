# Veterinary Shop Management System

A full-stack web-based **Veterinary Shop Management System** developed to help small and medium-sized veterinary shops manage their daily operations digitally. The system replaces traditional paper-based record keeping with an organized platform for managing medicines, inventory, stock movements, sales, billing, and low-stock notifications, while offering customers (consumers) a read-only medicine catalog.

## Academic Information
- **Project Type:** Second Year Project (SYP)
- **Academic Year:** 2026–2027
- **Student:** Bhisma Narayan Khatri
- **Supervisor:** Pratik Mishra
- **Institution:** Itahari International College
- **University:** London Metropolitan University

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express.js, Multer (image uploads) |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| Database | MySQL 8.x |
| Version Control | Git and GitHub |

## Main Features

### 1. Authentication and Authorization
- User registration and login using username or email.
- Public consumer self-registration (`POST /api/auth/register-consumer`) which always assigns the `consumer` role on the server.
- Staff accounts can only be created by an authenticated Shop Owner.
- Secure password hashing using `bcryptjs`.
- Logout (JWT revocation via `revoked_tokens`) and password management.
- Role-Based Access Control (RBAC) across **three user roles**:
  - **Shop Owner (`shop_owner`)**: Full administrative access (users, medicines, stock adjustments, sales, billing, dashboard).
  - **Shop Staff (`shop_staff`)**: Daily operations (add/edit/delete medicines, view stock, record sales, generate digital bills).
  - **Consumer (`consumer`)**: Read-only access to the Medicine Catalog (image, name, short description, price, and `In Stock` / `Out of Stock` status) and their own profile/password. Consumers cannot access exact stock quantities, low-stock warnings, stock movements, sales, billing, or user management.

### 2. Medicine Management & Catalog
- Add new veterinary medicines with optional image upload and short description (`short_description`, max 100 chars).
- Image uploads handled via `multer` (JPG, PNG, WebP only, max 2MB) saved under `backend/uploads/medicines/` with random safe filenames and served statically at `/uploads/medicines/...`.
- View medicine cards and detailed medicine pages (with default SVG placeholder if no image is uploaded).
- Update and delete medicine records (Shop Owner and Shop Staff).
- Search medicines by name.

### 3. Stock Management
- Track available medicine quantities.
- Record stock additions and adjustments (Shop Owner).
- Maintain stock movement history (`stock_movements`).
- Display low-stock warnings when the available quantity reaches the minimum stock level (`Shop Owner` and `Shop Staff` only).

### 4. Sales and Digital Billing
- Record sales containing multiple medicines.
- Automatically calculate item prices and total bills.
- Automatically deduct sold quantities from available stock.
- Use MySQL transactions to maintain accurate stock records.
- Generate digital bills with print support.

## Project Scope

The system focuses on the essential operations of a veterinary shop and read-only catalog browsing for consumers.

The following features remain outside the scope of the project:
- Online payment gateways.
- Online ordering or shopping cart checkout for consumers.
- Supplier management.
- Advanced analytics and reporting.
- Multi-branch management.
- Delivery tracking.
- Artificial Intelligence and Machine Learning.
- IoT-based monitoring.

## Project Structure

```text
veterinary-shop-management-system/
│
├── .env.example
├── .gitignore
├── README.md
│
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── migrations/
│       ├── 001_add_medicine_image_and_description.sql
│       └── 002_add_consumer_role.sql
│
├── backend/
│   ├── package.json
│   ├── uploads/
│   │   └── medicines/
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       ├── middleware/
│       ├── controllers/
│       └── routes/
│
└── frontend/
    ├── package.json
    ├── index.html
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    ├── public/
    │   └── images/
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── assets/
        │   └── images/
        ├── context/
        ├── services/
        ├── components/
        └── pages/
```

## Installation and Setup

### 1. Prerequisites
Install the following software:
- Node.js and npm.
- MySQL 8.0 or later.
- Git.
- Visual Studio Code (recommended).

### 2. Clone the Repository

```bash
git clone https://github.com/khatri319/veterinary-shop-management-system.git
cd veterinary-shop-management-system
```

### 3. Database Setup

#### Fresh Installation
1. Start your MySQL server.
2. Create the database using the provided SQL schema.
3. Import the sample medicine records.

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

#### Existing Database (Running Migrations)
If you already imported an earlier version of `schema.sql`, apply the incremental migrations in order:

```bash
mysql -u root -p < database/migrations/001_add_medicine_image_and_description.sql
mysql -u root -p < database/migrations/002_add_consumer_role.sql
```

### 4. Backend Setup

Navigate to the backend folder and install dependencies:

```bash
cd backend
npm install
```

Configure your environment variables using `.env.example` (copy it to `backend/.env`). Set your database credentials and a secure `JWT_SECRET`. Uploaded medicine images are stored in `backend/uploads/medicines` (ignored by Git except `.gitkeep`).

Start the backend server:

```bash
npm run dev
```

The backend API will run at:

`http://localhost:5000`

### 5. Frontend Setup

Open a new terminal and navigate to the frontend folder:

```bash
cd frontend
npm install
npm run dev
```

The frontend application will run at:

`http://localhost:5173`

## Security Considerations

- Passwords are securely hashed using `bcryptjs` (12 salt rounds).
- JWT is used to authenticate users and includes role information.
- Logout and password changes revoke active JWT tokens via `revoked_tokens`.
- Protected backend routes verify authentication and enforce RBAC (`shop_owner`, `shop_staff`, `consumer`).
- Public consumer registration (`POST /api/auth/register-consumer`) hardcodes `role = 'consumer'` on the server.
- Uploaded images are strictly validated for MIME type (JPG/PNG/WebP), size (max 2MB), and stored with randomized UUID filenames.
- Environment variables protect sensitive configuration; real database credentials and `.env` files must never be committed to GitHub.

## Project Objective

The main objective of this project is to develop a user-friendly and reliable digital management system that simplifies veterinary shop operations, improves inventory accuracy, reduces manual record-keeping errors, makes sales and billing more efficient, and gives consumers an easy read-only catalog to check medicine availability.

---

**Veterinary Shop Management System**  
*Second Year Project (SYP) — 2026–2027*
