# Veterinary Shop Management System

A full-stack web-based **Veterinary Shop Management System** developed to help small and medium-sized veterinary shops manage their daily operations digitally. The system replaces traditional paper-based record keeping with an organized platform for managing products (medicines, pet food, and other shop items), inventory, stock movements, sales, billing, daily sales summaries, and low-stock notifications, while offering customers (consumers) a read-only product catalog.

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
  - **Shop Owner (`shop_owner`)**: Full administrative access (users, products, stock adjustments, sales, billing, daily sales, dashboard).
  - **Shop Staff (`shop_staff`)**: Daily operations (add/edit/delete products, view stock, record sales, generate digital bills, view daily sales summaries for their own bills).
  - **Consumer (`consumer`)**: Read-only access to the Product Catalog (image, name, short description, price, and `In Stock` / `Out of Stock` status) and their own profile/password. Consumers cannot access exact stock quantities, low-stock warnings, stock movements, sales, billing, or user management.

### 2. Product Management & Catalog
- Unified product catalog (keeps the existing `medicines` table) with **product types**:
  - **Medicine**
  - **Pet Food**
  - **Item** (other shop goods such as feeders, bowls, collars, syringes, grooming products)
- Each product type has its own category list:
  - **Medicine:** Antibiotic, Antiparasitic, Vitamin, Mineral, Hormone, Corticosteroid, Antiprotozoal, Vaccine, Other
  - **Pet Food:** Dry Food, Wet Food, Grain/Feed, Supplement, Treats, Other
  - **Item:** Feeder/Bowl, Grooming, Equipment, Accessories, Other
- Shared catalog config is defined in `backend/src/config/productCatalog.js` and mirrored in `frontend/src/constants/productCatalog.js` so backend validation and frontend dropdowns use the same values.
- Products support: name, category, brand, pack size (e.g. `1 kg`, `20 kg bag`), food type (pet food only: Starter/Grower/Layer/Maintenance/Puppy/Adult/All Stages/Other), short description, detailed description, image, unit/price/stock/expiry.
- Target animals per product (many-to-many via `product_animals`): Cattle, Buffalo, Goat, Sheep, Pig, Poultry, Duck, Horse, Dog, Cat, Fish, Rabbit, All Animals. One product can be for several animals (e.g. Layer Feed -> Poultry, Ivermectin -> Cattle/Buffalo/Goat/Sheep).
- Add, edit, delete products (Shop Owner and Shop Staff).
- Image uploads handled via `multer` (JPG, PNG, WebP only, max 2MB) saved under `backend/uploads/medicines/` with random safe filenames and served statically at `/uploads/medicines/...`.
- Product list supports tabs/filter chips (All / Medicines / Pet Food / Items), category filter, animal filter, and search by name.
- Consumer catalog uses the same filters in read-only mode.

### 3. Stock Management
- Track available quantities for all product types.
- Record stock additions and adjustments (Shop Owner).
- Maintain stock movement history (`stock_movements`).
- Display low-stock warnings when the available quantity reaches the minimum stock level (Shop Owner and Shop Staff only).

### 4. Sales, Billing, and Daily Sales
- Record sales containing multiple products of any type in one bill (medicine + pet food + items together).
- Product picker supports type filter, search, and shows pack size and available stock.
- Optional payment method on a sale (Cash / eSewa / Khalti / Other, from shop settings).
- Automatically calculate item prices and total bills.
- Automatically deduct sold quantities from available stock.
- Uses MySQL transactions to maintain accurate stock records and reject sales that exceed available stock.
- Every completed sale automatically creates a cash-ledger income entry in the same DB transaction.
- Generate digital bills with print support.
- **Daily Sales page** (Shop Owner and Shop Staff): date picker (default today) with previous/next day, summary cards (total sales amount, number of bills, total items sold), breakdown by product type and by animal, top 5 selling products, bill table with open/print, simple sales-by-type bars, and a print daily report button.
- RBAC for daily sales: **Shop Owner** sees all bills for the selected day; **Shop Staff** sees only their own bills for today or past dates.

### 5. Dashboard, Cash Balance, and Shop Footer
- Dashboard hero shows **Today's Sales** (total, bills, items sold, and % vs yesterday) and a bank-style **Today's Balance** card.
- **Today's Balance** formula: `Opening balance + Money in (today's sales + deposits) - Money out (today's expenses + withdrawals)`.
- Opening balance defaults to the previous day's closing balance; Shop Owner can set/correct the opening balance for a day.
- Shop Owner can add manual expense/deposit/withdrawal ledger entries and delete only manual entries (auto-created sale income entries cannot be deleted).
- **Cash Statement** page (`/ledger`) shows date-filtered ledger entries like a bank statement (time, description, in/out, running balance) with print support.
- Dashboard also includes: date selector (prev/next), animated count-up numbers, hover-lift cards, skeleton loading, 7-day sales SVG chart, quick actions, low-stock panel, expiring-soon panel (next 30 days), recent bills, and top-selling products today.
- **Editable footer** (dark 4-column layout) is shown on all logged-in pages, consumer catalog, and login/register pages. All footer content comes from DB table `shop_settings` (single row, id=1).
- Shop Owner can edit footer/shop details from **Shop Details** (`/settings`): shop name/tagline/address/phone/email/opening hours/footer note/copyright, payment method chips, and quick/support links (add/remove/reorder) with live preview.

#### Footer / Settings Permissions
- `GET /api/settings/shop` is public (footer is visible on login/consumer pages).
- `PUT /api/settings/shop` is **Shop Owner only** and validated (max lengths, valid email, safe internal link paths starting with `/`).
- Shop Owner sees Today's Sales + Today's Balance and can manage ledger entries.
- Shop Staff sees Today's Sales for their own bills only and **cannot** see balance or access ledger endpoints (backend returns 403).
- Consumers never see dashboard or ledger data (backend enforces role checks).

## How to Edit Footer / Shop Details

1. Log in as a **Shop Owner**.
2. Open **Shop Details** from the top menu (route: `/settings`).
3. Edit shop name, tagline, address, phone, email, opening hours, footer note, copyright, payment methods, and quick/support links.
4. Use the live preview to confirm the footer layout.
5. Click **Save Shop Details**. The footer updates across logged-in pages, consumer catalog, and login/register pages.

Note: footer content is stored in the `shop_settings` table (single row, `id=1`).

## Project Scope

The system focuses on the essential operations of a veterinary shop and read-only catalog browsing for consumers.

Included in scope (current):
- Product catalog for medicines, pet food, and other shop items.
- Animal-based product filtering.
- Sales/billing across mixed product types (with optional payment method).
- Daily sales summary/report (day-level).
- Dashboard Today's Sales and Today's Balance (cash ledger) with manual expense/deposit/withdrawal entries.
- Editable DB-backed shop/footer details (Shop Owner).

The following features remain outside the scope of the project:
- Online payment gateways.
- Online ordering or shopping cart checkout for consumers.
- Supplier management.
- Advanced analytics and reporting (monthly/yearly trends, forecasting, profit analytics).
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
│       ├── 002_add_consumer_role.sql
│       └── 003_products_and_animals.sql
?       ??? 004_shop_settings_and_ledger.sql
│
├── backend/
│   ├── package.json
│   ├── uploads/
│   │   └── medicines/
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   ├── db.js
│       │   └── productCatalog.js
│       ├── middleware/
│       ├── controllers/
│       └── routes/
│
└── frontend/
    ├── package.json
    ├── index.html
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── constants/
        │   └── productCatalog.js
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
2. Create the database and import schema + seed data.

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

#### Existing Database (Running Migrations)
If you already imported an earlier version of `schema.sql`, apply the incremental migrations in order:

```bash
mysql -u root -p < database/migrations/001_add_medicine_image_and_description.sql
mysql -u root -p < database/migrations/002_add_consumer_role.sql
mysql -u root -p < database/migrations/003_products_and_animals.sql
mysql -u root -p < database/migrations/004_shop_settings_and_ledger.sql
mysql -u root -p < database/migrations/005_animal_groups_and_more_products.sql
mysql -u root -p < database/migrations/006_default_product_images.sql
```

Migration `003_products_and_animals.sql` is safe to re-run (it checks `INFORMATION_SCHEMA` before adding columns/indexes and uses `CREATE TABLE IF NOT EXISTS` for `product_animals`).

Migration `004_shop_settings_and_ledger.sql` is also safe to re-run (checks `INFORMATION_SCHEMA` before altering `sales`, and uses `CREATE TABLE IF NOT EXISTS` for `shop_settings` and `cash_ledger`).

Migration `005_animal_groups_and_more_products.sql` is safe to re-run. It converts old individual animals to 3 animal groups (**Mammals, Birds, Fish**), adds `medicines.suitable_for`, clears farm-login product image URLs, and inserts additional sample medicines/pet foods/items (including bird/fish coverage) without duplicating by name.

Migration `006_default_product_images.sql` is safe to re-run. It assigns generated local default product images (`/uploads/products/<slug>.png`) only when a product has no real photo/placeholder/farm-login image (it never overwrites real uploaded photos). To regenerate PNGs manually: `cd backend && npm run generate:images`.

After running migration 003, you can confirm:

```sql
USE veterinary_shop_db;
SHOW COLUMNS FROM medicines;
SHOW TABLES LIKE 'product_animals';
SHOW TABLES LIKE 'shop_settings';
SHOW TABLES LIKE 'cash_ledger';
```

### 4. Backend Setup

Navigate to the backend folder and install dependencies:

```bash
cd backend
npm install
```

Configure your environment variables using `.env.example` (copy it to `backend/.env`). Set your database credentials and a secure `JWT_SECRET`. Uploaded product images are stored in `backend/uploads/medicines` (ignored by Git except `.gitkeep`).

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

## API Notes (Key Endpoints)

- `GET /api/medicines` - list products (supports `search`, `type`/`product_type`, `category`, `animal`; consumers receive read-only projection)
- `POST /api/medicines` - create product (Shop Owner / Shop Staff)
- `PUT /api/medicines/:id` - update product (Shop Owner / Shop Staff)
- `POST /api/sales` - record mixed-product sale (transactional stock deduction)
- `GET /api/sales/daily?date=YYYY-MM-DD` - daily sales summary (Shop Owner: all bills; Shop Staff: own bills, today/past)

## Security Considerations

- Passwords are securely hashed using `bcryptjs` (12 salt rounds).
- JWT is used to authenticate users and includes role information.
- Logout and password changes revoke active JWT tokens via `revoked_tokens`.
- Protected backend routes verify authentication and enforce RBAC (`shop_owner`, `shop_staff`, `consumer`).
- Public consumer registration (`POST /api/auth/register-consumer`) hardcodes `role = 'consumer'` on the server.
- Uploaded images are strictly validated for MIME type (JPG/PNG/WebP), size (max 2MB), and stored with randomized UUID filenames.
- Environment variables protect sensitive configuration; real database credentials and `.env` files must never be committed to GitHub.

## Project Objective

The main objective of this project is to develop a user-friendly and reliable digital management system that simplifies veterinary shop operations, improves inventory accuracy, reduces manual record-keeping errors, makes sales and billing more efficient, supports day-to-day selling of medicines and related products, and gives consumers an easy read-only catalog to check product availability.

---

**Veterinary Shop Management System**  
*Second Year Project (SYP) — 2026–2027*
