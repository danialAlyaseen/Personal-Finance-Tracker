# Ledgerly — Personal Finance Tracker

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

A full-stack web application for tracking personal income and expenses, with an interactive dashboard, transaction management, and secure user authentication.

** Live demo:** [[personal-finance-tracker-rho-cyan.vercel.app](https://personal-finance-tracker-ten-tawny.vercel.app/)]([https://personal-finance-tracker-rho-cyan.vercel.app/](https://personal-finance-tracker-ten-tawny.vercel.app/))

## Features

- **User Authentication** — Register/Login with JWT-based auth and protected routes
- **Dashboard** — Visual overview of income, expenses, and balance with charts (Chart.js)
- **Transaction Management** — Add, edit, and delete income/expense transactions
- **Category Breakdown** — See where your money goes by spending category
- **Monthly Summary** — Track income vs. expenses trends over the last 6 months

## Security

- **Password hashing** with bcrypt (12 salt rounds)
- **Rate limiting** on login (10 attempts / 15 min) and registration (10 accounts / hour) per IP, via `express-rate-limit`
- **Account lockout** — an account locks for 15 minutes after 5 consecutive failed login attempts
- **Input validation** on every endpoint (both client and server side) via `express-validator` — email format, password strength rules, whitelisted transaction categories/types, length limits, etc.
- **Generic auth error messages** — login never reveals whether an email exists or is locked, and the login endpoint runs a dummy bcrypt compare for unknown emails to reduce timing-based user enumeration
- **Security headers** via `helmet`, restricted **CORS** to a configured frontend origin, and a request body size limit
- Parameterized SQL queries throughout (no string-concatenated queries)

## Tech Stack

**Frontend**

- React 18 + Vite
- React Router DOM
- Chart.js / react-chartjs-2
- Axios

**Backend**

- Node.js + Express
- PostgreSQL (`pg`)
- JWT (jsonwebtoken) for authentication
- bcryptjs for password hashing
- express-validator, express-rate-limit, helmet

## Screenshots

### Login

![Login](./screenshots/login.png)

### Register

![Register](./screenshots/register.png)

### Dashboard

![Dashboard](./screenshots/dashboard.png)

### Transactions

![Transactions](./screenshots/transactions.png)

## Project Structure

```
personal finance tracker/
├── docker-compose.yml     # One-command setup: db + backend + frontend
├── .env.docker.example
├── backend-project/
│   ├── config/            # Database connection
│   ├── controllers/       # Business logic (auth, transactions, dashboard)
│   ├── middleware/        # JWT auth, validation, rate limiting
│   ├── routes/            # API route definitions
│   ├── migrations/        # SQL schema + migrations
│   ├── Dockerfile
│   └── index.js           # App entry point
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── components/    # Sidebar, ProtectedRoute
        ├── context/       # Auth context (global auth state)
        ├── pages/         # Login, Register, Dashboard, Transactions
        ├── services/      # API service
        └── utils/         # Client-side validation
```

## Getting Started

### Option A — Docker Compose (easiest, one command)

No need to install Node.js or PostgreSQL — Docker runs everything (backend, frontend, and database) in isolated containers for you.

**Prerequisites:** [Docker](https://www.docker.com/) + Docker Compose installed.

```bash
git clone https://github.com/danialAlyaseen/personal-finance-tracker.git
cd "personal finance tracker"
cp .env.docker.example .env
# Open .env and set a real JWT_SECRET and DB_PASSWORD

docker compose up --build
```

That's it. Once it's up:

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend API: [http://localhost:5000/api](http://localhost:5000/api)
- PostgreSQL: `localhost:5432` (the `users`/`transactions` tables are created automatically on first run)

Stop everything with `docker compose down` (add `-v` to also wipe the database volume and start fresh next time).

> **Docker vs. running locally:** with Docker, PostgreSQL, Node, and all dependencies run inside containers built from the `Dockerfile`s in `backend-project/` and `frontend/` — you don't install anything on your machine besides Docker itself, and the database schema is applied automatically from `backend-project/migrations/`. Running locally (Option B) uses your own installed Node.js and PostgreSQL directly, which is closer to a typical development setup with hot-reload (`npm run dev`), but requires installing and configuring PostgreSQL yourself.

### Option B — Run locally (Node.js + PostgreSQL installed on your machine)

#### Prerequisites

- Node.js (v18+ recommended)
- PostgreSQL installed and running

#### 1. Clone the repository

```bash
git clonehttps://github.com/danialAlyaseen/personal-finance-tracker.git
cd "personal finance tracker"
```

#### 2. Create the database

```bash
psql -U postgres
```

```sql
CREATE DATABASE personal_finance_tracker;
\q
```

Then apply the schema:

```bash
cd backend-project
psql -U postgres -d personal_finance_tracker -f migrations/000_init_schema.sql
```

#### 3. Backend setup

```bash
npm install
cp .env.example .env
# Fill in your own DB credentials and JWT secret in .env
npm run dev
```

The backend runs on `http://localhost:5000` by default.

#### 4. Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` by default.

## Environment Variables

Create a `.env` file inside `backend-project/` based on `.env.example`:

```env
PORT=5000
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=personal_finance_tracker
DB_SSL=false        # true only for managed cloud Postgres (Render, Supabase, etc.)
JWT_SECRET=your_jwt_secret
CORS_ORIGIN=http://localhost:5173
```

For Docker Compose, copy `.env.docker.example` to `.env` in the project root instead — see [Option A above](#option-a--docker-compose-easiest-one-command).

## API Endpoints

| Method | Endpoint                 | Description                               | Auth Required |
| ------ | ------------------------ | ----------------------------------------- | :-----------: |
| POST   | `/api/auth/register`     | Register a new user                       |      ❌       |
| POST   | `/api/auth/login`        | Login and receive a JWT token             |      ❌       |
| GET    | `/api/transactions`      | Get all transactions (filtered/paginated) |      ✅       |
| POST   | `/api/transactions`      | Add a new transaction                     |      ✅       |
| PUT    | `/api/transactions/:id`  | Update a transaction                      |      ✅       |
| DELETE | `/api/transactions/:id`  | Delete a transaction                      |      ✅       |
| GET    | `/api/dashboard/summary` | Get dashboard summary stats               |      ✅       |

`/api/auth/login` and `/api/auth/register` are rate-limited per IP and return `429` when exceeded. A locked account returns `423` on login.

## Possible Future Improvements

- Budget limits & alerts per category
- Export transactions to CSV/PDF
- Recurring transactions
- Dark mode

## License

This project is open source and available under the [MIT License](LICENSE).
