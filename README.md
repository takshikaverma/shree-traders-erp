# Shree Traders – Mini ERP

A small MERN application for customers, products, sales orders, inventory, invoices and a sales dashboard.

## Stack
- React + Vite + React Router
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication, bcrypt password hashing and Zod request validation

## Requirements
- Node.js 18 or newer
- MongoDB running locally, or a MongoDB connection string

## Run locally

### 1. Backend
```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

Update `MONGO_URI` and `JWT_SECRET` in `server/.env` before running the application.

The API runs at `http://localhost:5000`.

### 2. Frontend
Open another terminal:
```bash
cd client
npm install
npm run dev
```

Open the URL shown by Vite (normally `http://localhost:5173`).

## Demo login
The seed script creates these two accounts:

| Role | Email | Password |
|---|---|---|
| Admin | admin@shreetraders.com | Admin@123 |
| Sales User | sales@shreetraders.com | Sales@123 |

Change these passwords before using the application outside a local demo.

## Seed data
`npm run seed` creates or updates the two demo users, five customers and ten products. It does not wipe existing collections. Opening stock is added to the stock ledger only when a product is first created by the seed.

## Main features
- Shared login page with JWT and role-protected React routes.
- Customer create, view, edit, delete, GSTIN validation, search and pagination.
- Product create, view, edit, delete, unique SKU, allowed units and GST rates. Stock is not editable on the product edit form.
- Draft sales orders with multiple products, CGST/SGST for Madhya Pradesh and IGST for other states.
- Order numbers in `SO-YYYY-0001` format.
- Confirming an order deducts stock using atomic conditional updates. If one line cannot be fulfilled, earlier deductions in that confirmation attempt are restored.
- Only Admin can delete customers/products or cancel confirmed orders.
- Invoice generation from a confirmed order, printable invoice and amount in Indian currency words.
- Stock ledger with opening, sale and reversal entries and a running balance.
- Dashboard with current-month sales, order counts, top five products and low-stock products.

## Notes and assumptions
- The seller state is Madhya Pradesh. Configure seller name, state and GSTIN in `.env`.
- GSTIN validation checks the 15-character structure and state-code prefix. It is a format check, not a GST portal verification.
- Invoice PDF download, Excel export, Docker, deployment, automated tests and audit log are optional bonus items and are not included.
- Stock changes only through opening stock, order confirmation and cancellation reversal. Product edits cannot change current stock.
- The API uses atomic conditional stock updates for each product and compensates earlier deductions if a later item is short. For a production deployment, use a MongoDB replica set and transactions for the entire order/ledger/status workflow.

## API overview
All endpoints except `POST /api/auth/login` require `Authorization: Bearer <token>`.

- `/api/customers` – customer CRUD and search
- `/api/products` – product CRUD and stock ledger
- `/api/orders` – draft orders, edit, confirm and cancel
- `/api/inventory` – stock ledger
- `/api/invoices` – generate and read invoices
- `/api/dashboard` – dashboard summary

## Suggested screen recording
Show both roles logging in, create a customer and product, create a draft order, confirm it and show stock reducing, try to confirm an order with insufficient stock, cancel a confirmed order as Admin, print the invoice and finish on the dashboard.
