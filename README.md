# Veterinary Shop Management System

A full-stack web-based **Veterinary Shop Management System** developed to help small and medium-sized veterinary shops manage their daily operations digitally. The system replaces traditional paper-based record keeping with an organized platform for managing medicines, inventory, stock movements, sales, billing, and low-stock notifications.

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
| Backend | Node.js, Express.js |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| Database | MySQL 8.x |
| Version Control | Git and GitHub |

## Main Features

### 1. Authentication and Authorization
- User registration and login using username or email.
- Secure password hashing using bcryptjs.
- Logout and password management.
- Role-Based Access Control (RBAC).
- Two user roles: Shop Owner and Shop Staff.
- Protected routes and authorized access to system features.

### 2. Medicine Management
- Add new veterinary medicines.
- View medicine details.
- Update medicine information.
- Delete medicine records.
- Search medicines by name.

### 3. Stock Management
- Track available medicine quantities.
- Record stock additions and adjustments.
- Maintain stock movement history.
- Display low-stock warnings when the available quantity reaches the minimum stock level.

### 4. Sales and Digital Billing
- Record sales containing multiple medicines.
- Automatically calculate item prices and total bills.
- Automatically deduct sold quantities from available stock.
- Use MySQL transactions to maintain accurate stock records.
- Generate digital bills with print support.

## Project Scope

The initial version focuses on the essential operations of a veterinary shop.

The following features are outside the scope of the initial MVP:
- Online payment gateways.
- Online ordering.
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
│   └── seed.sql
│
├── backend/
│   ├── package.json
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
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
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

1. Start your MySQL server.
2. Create the database using the provided SQL schema.
3. Import the sample medicine records.

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 4. Backend Setup

Navigate to the backend folder:

```bash
cd backend
npm install
```

Configure your environment variables using the example file. Set your database credentials and a secure JWT secret.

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

- Passwords are securely hashed using bcryptjs.
- JWT is used to authenticate users.
- Protected backend routes verify user authentication.
- Role-Based Access Control restricts unauthorized operations.
- Environment variables are used to protect sensitive configuration.
- Database transactions help maintain accurate stock and sales records.
- Real database credentials and `.env` files must never be committed to GitHub.

## Project Objective

The main objective of this project is to develop a user-friendly and reliable digital management system that simplifies veterinary shop operations, improves inventory accuracy, reduces manual record-keeping errors, and makes sales and billing more efficient.

---

**Veterinary Shop Management System**  
*Second Year Project (SYP) — 2026–2027*
