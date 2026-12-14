# Print Order Tracker

A full-stack web application for managing and tracking print orders, built with a **Vue 3 + TypeScript** frontend and a **Dual Backend architecture** (**Node.js/Express + Prisma ORM** and **Ruby on Rails + ActiveRecord ORM**) connected to a shared **PostgreSQL (Supabase)** database.

---

## Architecture Overview

```
                    ┌─────────────────────────────────────────┐
                    │       Frontend (Vue 3 + TypeScript)     │
                    │     Pinia • Vue Router • Axios • Vite   │
                    │              Hosted on Vercel           │
                    └────────────────────┬────────────────────┘
                                         │ RESTful API + JWT
                    ┌────────────────────┴────────────────────┐
                    ▼                                         ▼
┌─────────────────────────────────────┐   ┌─────────────────────────────────────┐
│        Backend 1: Node.js           │   │     Backend 2: Ruby on Rails        │
│   Express 5 • TypeScript • Prisma   │   │      Rails 8 • ActiveRecord         │
│          Hosted on Render           │   │          Hosted on Render           │
└──────────────────┬──────────────────┘   └──────────────────┬──────────────────┘
                   └────────────────────┬────────────────────┘
                                        ▼
                    ┌─────────────────────────────────────────┐
                    │      Shared PostgreSQL (Supabase)       │
                    │         Tables: users, orders           │
                    └─────────────────────────────────────────┘

        Image Assets (Order Designs) ──► Cloudinary
```

### Why Dual Backends?
Both backends expose the **exact same RESTful API contract** and share the **same PostgreSQL schema**. Switching between the Node.js and Ruby on Rails backend only requires changing `VITE_API_URL` on the frontend. The UI automatically calls `GET /api/health` on load and displays a badge showing which backend is currently serving requests.

---

## Tech Stack

- **Frontend:** Vue 3 (`<script setup>`), TypeScript, Pinia, Vue Router (Hash History), Axios, Vite
- **Backend (Node.js):** Node.js, Express 5, TypeScript, Prisma ORM, `bcrypt`, `jsonwebtoken`
- **Backend (Ruby on Rails):** Ruby on Rails 8 (API mode), ActiveRecord ORM, `bcrypt` (`has_secure_password`), `jwt`, `rack-cors`, Puma
- **Database:** PostgreSQL hosted on Supabase
- **Media Storage:** Cloudinary (for order design images)
- **Deployment:** Vercel (Frontend), Render (Backends), Supabase (Database)

---

## Project Structure

```text
print-order-tracker/
├── frontend/          # Vue 3 + TypeScript SPA
│   ├── src/
│   │   ├── router/    # Vue Router (Hash History + Auth/Admin guards)
│   │   ├── services/  # Axios client with JWT interceptor
│   │   ├── stores/    # Pinia auth store
│   │   └── views/     # LoginView, OrdersView, AdminDashboard, UsersManagement, OrdersManagement
├── backend/           # Node.js + Express + Prisma ORM backend
│   ├── prisma/        # schema.prisma (mapped to shared PostgreSQL tables)
│   └── src/           # Express entry point, routes, controllers, JWT middleware
└── backend-ror/       # Ruby on Rails 8 + ActiveRecord backend
    ├── app/           # Models & API controllers
    ├── config/        # routes.rb, CORS, database config
    └── db/            # Migrations & seeds
```

---

## Features & Roles

- **Authentication:** Register & Login with JWT (`Authorization: Bearer <token>`), password hashing via `bcrypt`.
- **Roles:**
  - `CUSTOMER`: Create print orders (with design image upload via Cloudinary), view own orders, cancel `PENDING` orders.
  - `STAFF`: View orders, update order status (`PENDING` → `PRINTING` → `COMPLETED`), delete orders.
  - `ADMIN`: Full access to Admin Panel (`/admin/users`, `/admin/orders`) to manage users and all orders.
- **Live Backend Indicator:** Navbar / Login badge displays active backend (`BE: Node.js (Express + Prisma)` or `BE: Ruby on Rails (ActiveRecord)`).

---

## API Endpoints

Both backends implement the same endpoints under `/api`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check + active backend identifier (`nodejs` / `ror`) |
| `POST` | `/api/auth/register` | Register a new account |
| `POST` | `/api/auth/login` | Login and receive JWT token |
| `GET` | `/api/orders` | List orders (scoped by role) |
| `POST` | `/api/orders` | Create a new print order |
| `PATCH` | `/api/orders/:id/status` | Update order status (`STAFF` / `ADMIN`) |
| `DELETE` | `/api/orders/:id` | Cancel (`CUSTOMER` if pending) or delete (`STAFF` / `ADMIN`) |
| `GET/POST/PATCH/DELETE` | `/api/admin/users` | Admin user management |
| `GET/PATCH` | `/api/admin/orders` | Admin order management |

---

## Local Development Setup

### Prerequisites
- Node.js (v20+)
- Ruby & Bundler (for the Rails backend)
- A PostgreSQL database URL (local PostgreSQL or Supabase)

### 1. Run Frontend (`frontend/`)

```bash
cd frontend
npm install
```

Create `frontend/.env` (optional — defaults to `http://localhost:5000/api`):
```env
VITE_API_URL=http://localhost:5000/api
```

Start the dev server:
```bash
npm run dev
```

### 2. Run Node.js Backend (`backend/`)

```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your_jwt_secret"
```

Generate Prisma client and start server:
```bash
npx prisma generate
npm run dev
```

Build for production:
```bash
npm run build
npm start
```

### 3. Run Ruby on Rails Backend (`backend-ror/`)

```bash
cd backend-ror
bundle install
```

Create `backend-ror/.env`:
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your_jwt_secret"
```

Run migrations (if setting up a fresh DB) and start server:
```bash
rails db:migrate
rails server -p 3000
```

> To connect the frontend to the Rails backend locally, set `VITE_API_URL=http://localhost:3000/api` in `frontend/.env`.

---

## Deployment

| Component | Platform | Configuration Notes |
| :--- | :--- | :--- |
| **Frontend** | Vercel | Root Directory: `frontend`. Build command: `npm run build`. Output: `dist`. Set `VITE_API_URL` to your Render backend URL (`/api`). Uses Vue Router Hash History to prevent 404 on refresh. |
| **Node.js Backend** | Render | Root Directory: `backend`. Build: `npm install && npx prisma generate && npm run build`. Start: `npm start`. Set `DATABASE_URL` and `JWT_SECRET`. |
| **Rails Backend** | Render | Root Directory: `backend-ror`. Build: `bundle install`. Start: `bundle exec puma -C config/puma.rb`. Set `DATABASE_URL`, `JWT_SECRET`, and `RAILS_MASTER_KEY`. |
| **Database** | Supabase | Hosted PostgreSQL shared by both backends via `DATABASE_URL`. |
| **Images** | Cloudinary | Stores uploaded print design images. |
