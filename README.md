# FinSight

FinSight is a full-stack personal finance web application for tracking income and expenses, organizing transactions by category, managing budgets and alerts, and viewing spending forecasts.

## Live Demo

- **Frontend (Netlify):** https://finsiight.netlify.app
- **Backend API (Render):** https://finsight-backend-soii.onrender.com

> **Note:** The backend runs on Render's free tier and spins down after about 15 minutes of inactivity. The first login or signup request after an idle period may take roughly 30–60 seconds while the container wakes up.

## Features

- **JWT Authentication:** User registration, login, and stateless Bearer-token authentication across protected API routes.
- **Income & Expense Tracking:** Interactive transaction modal supporting Expense/Income toggles, amount, category selection, date, and description.
- **Custom Categories:** User-scoped categories filtered by transaction type, with fallback support for uncategorized entries.
- **Financial Overview:** Live transaction summaries, budget tracking, alerts, and spending forecast predictions.
- **Production Security & SPA Routing:** Explicit CORS origin allowlist with preflight `OPTIONS` handling (`GlobalCorsFilter`), rotated production JWT signing secret, Hibernate schema validation (`validate`), and Netlify SPA redirect routing.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Axios, Framer Motion |
| Backend | Java 21, Spring Boot 4.2.1, Spring Security, Spring Data JPA (Hibernate), JWT, Maven |
| Database | PostgreSQL |
| Containerization | Docker (multi-stage build with Eclipse Temurin 21) |
| Hosting | Netlify (frontend), Render (backend) |

## Project Structure

```text
FinSight/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/finsight/user_service/
│       │   └── security/
│       │       ├── GlobalCorsFilter.java
│       │       ├── JwtAuthenticationFilter.java
│       │       ├── JwtService.java
│       │       └── SecurityConfig.java
│       └── resources/
│           └── application.properties
└── frontend/
    ├── public/
    │   └── _redirects
    └── src/
        ├── api/
        │   └── axios.js
        ├── pages/
        │   ├── Dashboard.jsx
        │   └── Register.jsx
        └── index.css
```

## API Endpoints

All routes except registration and login require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/users/register` | Public | Create a new user account |
| `POST` | `/api/users/login` | Public | Authenticate user and issue JWT |
| `GET` | `/api/users/me` | Protected | Fetch the authenticated user's profile |
| `GET` / `POST` | `/api/categories` | Protected | List or create income/expense categories |
| `GET` / `POST` | `/api/transactions` | Protected | List or create transactions |
| `GET` | `/api/transactions/summary` | Protected | Fetch income/expense summary metrics |
| `GET` | `/api/budgets` | Protected | Fetch user budgets |
| `GET` | `/api/alerts` | Protected | Fetch spending alerts |
| `GET` | `/api/predictions` | Protected | Fetch spending forecasts |

## Environment Variables

### Backend (Render)

| Variable | Purpose | Production Setting |
| --- | --- | --- |
| `FRONTEND_URL` | Allowed CORS frontend origin | `https://finsiight.netlify.app` |
| `JWT_SECRET` | Signing key for JWT tokens | Randomly generated 32-byte Base64 secret |
| `JWT_EXPIRATION` | Token lifetime in milliseconds | `86400000` (24 hours) |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | Hibernate schema strategy | `validate` (`update` for initial table creation) |
| `SPRING_DATASOURCE_URL` | PostgreSQL JDBC connection URL | Render/hosted PostgreSQL JDBC URL |
| `SPRING_DATASOURCE_USERNAME` | PostgreSQL database user | Hosted database username |
| `SPRING_DATASOURCE_PASSWORD` | PostgreSQL database password | Hosted database password |

### Frontend (Netlify)

| Variable | Purpose | Production Value |
| --- | --- | --- |
| `VITE_API_URL` | Backend API base URL baked in at build time | `https://finsight-backend-soii.onrender.com/api` |

## Local Development

### 1. Clone the repository

```bash
git clone [https://github.com/SarveshSS22/FinSight.git](https://github.com/SarveshSS22/FinSight.git)
cd FinSight
```

### 2. Run the backend (port 8081)

Ensure PostgreSQL is running locally and configured in `backend/src/main/resources/application.properties` (or via environment variables), then start Spring Boot:

```bash
cd backend
mvn spring-boot:run
```

The API listens on `http://localhost:8081`.

### 3. Run the frontend (port 5173)

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite serves the app at `http://localhost:5173`. Set `VITE_API_URL=http://localhost:8081/api` in `frontend/.env` when pointing to your local backend.

## Deployment Notes

- **Backend (Docker on Render):** `backend/Dockerfile` uses a multi-stage build (`maven:3.9.9-eclipse-temurin-21` to package the JAR, then `eclipse-temurin:21-jre-alpine` to run `app.jar` on port `8081`).
- **Frontend (Netlify):** Built with `npm run build` from the `frontend` base directory and published from `dist`. `frontend/public/_redirects` contains `/* /index.html 200` so refreshing nested routes like `/dashboard` resolves cleanly.
- **CORS:** `GlobalCorsFilter` runs at highest precedence to return proper preflight headers for `https://finsiight.netlify.app`, the configured `FRONTEND_URL`, and local `localhost`/`127.0.0.1` development origins.

## Author

**Sarvesh** — [github.com/SarveshSS22](https://github.com/SarveshSS22)