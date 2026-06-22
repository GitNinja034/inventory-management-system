# InvenTrack — Inventory & Order Management System

A full-stack application to manage products, customers, and orders with real-time inventory control.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | FastAPI (Python) |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Frontend | React + Vite |
| Styling | Vanilla CSS (glassmorphism) |
| Containerization | Docker + Docker Compose |

## Quick Start (Docker — Recommended)

> **Requires**: [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

```bash
# 1. Clone the project and navigate into it
cd inventory_management

# 2. Copy environment variables
cp .env.example .env

# 3. Build and start all services
docker-compose up --build
```

Then open:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs (Swagger)**: http://localhost:8000/docs

---

## Running Without Docker (Development)

### Backend

```bash
# Prerequisites: Python 3.11+, PostgreSQL running locally

cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate     # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Set database connection
# Edit backend/.env and set DATABASE_URL to your local PostgreSQL
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db

# Start the server
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:5173

---

## Business Rules Implemented

- **Unique Product SKUs**: Two products cannot share the same SKU
- **Unique Customer Emails**: No duplicate email addresses allowed
- **Inventory Validation**: Orders cannot be placed if stock is insufficient
- **Automatic Stock Deduction**: When an order is placed, product stock is reduced automatically
- **Stock Restoration**: Cancelling an order restores the stock
- **Transaction Safety**: If any item in an order fails, the entire transaction is rolled back

---

## API Endpoints Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List all products |
| POST | `/api/products` | Create a new product |
| GET | `/api/products/{id}` | Get one product |
| PUT | `/api/products/{id}` | Update a product |
| DELETE | `/api/products/{id}` | Delete a product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers` | List all customers |
| POST | `/api/customers` | Create a customer |
| GET | `/api/customers/{id}` | Get one customer |
| PUT | `/api/customers/{id}` | Update a customer |
| DELETE | `/api/customers/{id}` | Delete a customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List all orders |
| POST | `/api/orders` | Place a new order |
| GET | `/api/orders/{id}` | Get order details |
| PUT | `/api/orders/{id}/status` | Update order status |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Get system-wide metrics |
