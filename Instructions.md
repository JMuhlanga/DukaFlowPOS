# DukaFlowPOS

A Point of Sale (POS) system with a Node.js/Express backend and React frontend.

---

## Prerequisites

- **Node.js** v22 or later (v26+ recommended — the backend uses the built-in `node:sqlite` module)
- **npm** v9 or later (bundled with Node.js)
- **Git** (to clone the repository)

---

## First-Time Setup

### 1. Install dependencies

From the project root, install all workspace packages at once:

```bash
npm run install:all
```

Or install each side separately:

```bash
cd DukaFlow-backend  && npm install
cd DukaFlow-frontend && npm install
```

### 2. Run the database migration

This creates the SQLite database and seeds the default admin account.

```bash
cd DukaFlow-backend
npm run migrate
```

The database file is created at `DukaFlow-backend/data/dukaflow.db`.

Default admin credentials created by the migration:

| Field    | Value    |
|----------|----------|
| Username | `admin`  |
| Password | `pass1234` |

> The migration is safe to re-run — it will not overwrite an existing admin account.

---

## Running the Project

### Development (both backend and frontend together)

From the project root:

```bash
npm run dev
```

This starts both servers concurrently:

| Service  | URL                      |
|----------|--------------------------|
| Backend  | http://localhost:4000    |
| Frontend | http://localhost:5173    |

### Backend only

```bash
cd DukaFlow-backend
npm run dev     # with file-watch auto-restart
# or
npm start       # no auto-restart
```

### Frontend only

```bash
cd DukaFlow-frontend
npm run dev
```

---

## Environment Variables

The backend reads from `DukaFlow-backend/.env`. A working default is created on first clone:

| Variable     | Default               | Description                        |
|--------------|-----------------------|------------------------------------|
| `DB_PATH`    | `./data/dukaflow.db`  | Path to the SQLite database file   |
| `JWT_SECRET` | *(set in .env)*       | Secret key used to sign JWT tokens |
| `PORT`       | `4000`                | Port the backend listens on        |

---

## Project Structure

```
DukaFlowPOS/
├── DukaFlow-backend/        # Express API (port 4000)
│   ├── src/
│   │   ├── config/db.js     # SQLite adapter
│   │   ├── controllers/     # Request handlers
│   │   ├── models/          # SQL queries
│   │   ├── routes/          # API route definitions
│   │   ├── services/        # Business logic
│   │   └── middleware/      # Auth & logging
│   ├── migrations/
│   │   ├── 001_initial_schema.sql   # Schema definition
│   │   └── migrate.js               # Migration runner
│   └── data/                # SQLite database files (gitignored)
└── DukaFlow-frontend/       # React + Vite app (port 5173)
    └── src/
```

---

## API Endpoints

| Method | Path                              | Auth required | Description              |
|--------|-----------------------------------|---------------|--------------------------|
| POST   | `/api/auth/login`                 | No            | Log in, receive JWT      |
| POST   | `/api/auth/logout`                | No            | Invalidate token         |
| POST   | `/api/auth/register`              | Admin         | Create a new user        |
| GET    | `/api/auth/getUsers`              | Admin         | List all users           |
| DELETE | `/api/auth/deleteUser/:username`  | Admin         | Delete a user            |
| GET    | `/api/products`                   | Yes           | List all products        |
| POST   | `/api/products`                   | Yes           | Add a product            |
| PUT    | `/api/products/:id`               | Yes           | Update a product         |
| DELETE | `/api/products/:id`               | Yes           | Delete a product         |
| GET    | `/api/sales`                      | Yes           | List all sales           |
| POST   | `/api/sales`                      | Yes           | Record a new sale        |
| GET    | `/api/dashboard`                  | Yes           | Dashboard statistics     |
| GET    | `/api/settings`                   | Yes           | Get store settings       |
| POST   | `/api/settings`                   | Yes           | Update store settings    |
