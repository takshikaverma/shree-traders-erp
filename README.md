# Shree Traders – Mini ERP

A MERN Stack-based Mini ERP application developed for Shree Traders to manage customers, products, sales orders, inventory, GST calculations, invoices, and business dashboard reports.

## 1. Technology Stack

**Frontend**
- React.js
- Vite
- React Router
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt password hashing
- Zod request validation

## 2. Project Requirements

- Node.js 18 or newer
- npm
- MongoDB local installation or MongoDB Atlas account
- Git

## 3. Installation and Local Setup

### Step 1: Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/shree-traders-erp.git
cd shree-traders-erp
```

Replace `YOUR_USERNAME` with your GitHub username.

### Step 2: Install backend dependencies

```bash
cd server
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `server` folder.

Copy the contents of `server/.env.example` into `server/.env` and configure the values.

Example:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/shree_traders
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
SELLER_NAME=Shree Traders
SELLER_STATE=Madhya Pradesh
SELLER_GSTIN=
```

### Step 4: Seed the database

Make sure MongoDB is running, then execute:

```bash
npm run seed
```

The seed script creates the demo Admin and Sales User accounts, five customers, and ten products.

### Step 5: Start the backend

```bash
npm run dev
```

Backend API:

`http://localhost:5000`

### Step 6: Install and start the frontend

Open a new terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Open the frontend URL shown by Vite, normally:

`http://localhost:5173`

## 4. Environment Variables Explained

| Variable | Description |
|---|---|
| PORT | Port on which the backend server runs |
| MONGODB_URI | MongoDB database connection string |
| JWT_SECRET | Secret key used to sign authentication tokens |
| JWT_EXPIRES_IN | JWT token expiration time |
| CLIENT_URL | Frontend URL allowed by backend CORS |
| SELLER_NAME | Business name displayed on invoices |
| SELLER_STATE | Seller state used for GST calculation |
| SELLER_GSTIN | Seller GST identification number, if applicable |

Security: Never upload the actual `.env` file or database credentials to GitHub. Only `.env.example` should be committed.

## 5. Demo Login Credentials

The seed script creates two user accounts.

| Role | Email | Password |
|---|---|---|
| Admin | admin@shreetraders.com | Admin@123 |
| Sales User | sales@shreetraders.com | Sales@123 |

Admin: Full access to customer, product, order, inventory, invoice, and dashboard management.

Sales User: Can create and confirm sales orders but cannot delete customers or products or cancel confirmed orders.

These are demonstration credentials. Change them before using the application in production.

## 6. Main Features

### Authentication and Authorization
- Login using email and password.
- JWT-based authentication.
- Role-based access for Admin and Sales User.
- Protected frontend routes and backend API permissions.

### Customer Management
- Create, view, edit, and delete customers.
- GSTIN format validation.
- Customer search and server-side pagination.

### Product Management
- Create, view, edit, and delete products.
- Unique SKU validation.
- Supported units: Pcs, Kg, and Box.
- Supported GST rates: 0%, 5%, 12%, 18%, and 28%.
- Opening stock and reorder level.
- Current stock displayed separately and not directly editable.

### Sales Order Management
- Create sales orders with multiple products.
- Edit draft orders.
- Confirm orders and deduct stock.
- Prevent confirmation when stock is insufficient.
- Generate order numbers in `SO-YYYY-0001` format.
- Support Draft, Confirmed, Invoiced, and Cancelled statuses.
- Admin-only cancellation of confirmed orders.

### GST Calculation
- CGST and SGST for intra-state sales within Madhya Pradesh.
- IGST for inter-state sales.
- Automatic tax calculation based on applicable GST rates.

### Inventory Management
- Opening stock entries.
- Sale stock deduction entries.
- Reversal entries when confirmed orders are cancelled.
- Stock ledger with product, quantity, order reference, user, timestamp, and running balance.

### Invoice Management
- Generate invoices from confirmed orders.
- Display seller and customer details.
- Display product quantities, prices, and tax breakup.
- Display invoice totals in Indian currency words.
- Printable invoice.

### Dashboard
- Current-month sales summary.
- Order status counts.
- Top five selling products.
- Low-stock product information.

## 7. API Overview

All API endpoints except the login endpoint require a valid JWT token in the Authorization header.

Format:

`Authorization: Bearer <token>`

| API Route | Purpose |
|---|---|
| `/api/auth/login` | User login |
| `/api/customers` | Customer management |
| `/api/products` | Product management |
| `/api/orders` | Sales order management |
| `/api/inventory` | Inventory and stock ledger |
| `/api/invoices` | Invoice generation and retrieval |
| `/api/dashboard` | Dashboard summary |

## 8. Assumptions and Business Rules

- Admin has full access to the ERP.
- Sales Users have restricted permissions.
- Sales Users cannot delete customers or products.
- Sales Users cannot cancel confirmed orders.
- Stock is deducted only when an order is confirmed.
- Cancelling a confirmed order restores the deducted stock.
- Draft orders do not affect inventory.
- Invoiced orders are treated as immutable.
- The seller state is assumed to be Madhya Pradesh.
- GST calculation depends on the seller and customer states.
- GSTIN validation checks the expected format and state-code prefix; it does not verify GSTIN against the government GST portal.
- Product stock is maintained through inventory movements rather than direct product editing.

## 9. Technical Considerations

- MongoDB indexes and schema validations are used for data integrity.
- Backend validation and centralized error handling are implemented.
- Stock deduction uses atomic conditional updates to prevent stock from becoming negative.
- If a later product line cannot be fulfilled during confirmation, earlier deductions in that attempt are compensated.

For production use, a MongoDB replica set with transactions should be used to make the complete order, stock ledger, and status update workflow atomic.

## 10. Future Improvements

With additional development time, the following improvements could be implemented:

- Automated unit and integration tests.
- PDF invoice downloads.
- Excel export for reports and inventory.
- Audit logs for important user activities.
- Swagger API documentation.
- Docker-based deployment.
- Improved dashboard analytics and reporting.
- Production deployment with monitoring and automated backups.
