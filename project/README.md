# TaskFlow — Backend Intern Assignment

A scalable REST API with JWT authentication, role-based access control (RBAC), and a React frontend. Built as a production-ready reference implementation.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Backend    | Node.js, Express.js (v4)                |
| Database   | MongoDB via Mongoose ODM                |
| Auth       | JWT (jsonwebtoken) + bcryptjs           |
| Validation | express-validator                       |
| Security   | helmet, cors, express-rate-limit        |
| Logging    | Winston                                 |
| API Docs   | Swagger UI (OpenAPI 3.0)                |
| Frontend   | React 18, React Router v6, Axios        |
| Container  | Docker + Docker Compose + nginx         |

---

## Project Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express entry point
│   │   ├── config/
│   │   │   ├── database.js     # MongoDB connection
│   │   │   └── swagger.js      # Swagger spec
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── taskController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT verify + RBAC
│   │   │   ├── errorHandler.js # Central error handling
│   │   │   └── validators.js   # express-validator rules
│   │   ├── models/
│   │   │   ├── User.js         # User schema + password hashing
│   │   │   └── Task.js         # Task schema
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── taskRoutes.js
│   │   │   └── adminRoutes.js
│   │   └── utils/
│   │       └── logger.js       # Winston logger
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/index.js        # Axios instance + interceptors
│   │   ├── context/AuthContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js    # Task CRUD UI
│   │   │   └── AdminPanel.js   # User management + stats
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── TaskModal.js
│   │   └── index.css
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- MongoDB running locally (or use MongoDB Atlas)

### 1. Clone & Set Up Backend

```bash
cd backend
cp .env.example .env        # Edit JWT_SECRET and MONGODB_URI
npm install
npm run dev                  # Starts on http://localhost:5000
```

### 2. Set Up Frontend

```bash
cd frontend
npm install
npm start                    # Starts on http://localhost:3000
```

### 3. API Documentation

Visit **http://localhost:5000/api-docs** for full interactive Swagger UI.

---

## Docker (Full Stack)

```bash
# From project root:
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api/v1
- Swagger: http://localhost:5000/api-docs

---

## API Reference (v1)

Base URL: `/api/v1`

### Auth Endpoints

| Method | Path              | Auth     | Description         |
|--------|-------------------|----------|---------------------|
| POST   | /auth/register    | Public   | Register new user   |
| POST   | /auth/login       | Public   | Login, receive JWT  |
| GET    | /auth/me          | JWT      | Get current user    |
| PUT    | /auth/me          | JWT      | Update profile      |

### Task Endpoints (CRUD)

| Method | Path              | Auth     | Description                     |
|--------|-------------------|----------|---------------------------------|
| GET    | /tasks            | JWT      | List tasks (paginated, filtered)|
| GET    | /tasks/:id        | JWT      | Get single task                 |
| POST   | /tasks            | JWT      | Create task                     |
| PUT    | /tasks/:id        | JWT      | Update task                     |
| DELETE | /tasks/:id        | JWT      | Delete task                     |

### Admin Endpoints

| Method | Path                    | Auth        | Description              |
|--------|-------------------------|-------------|--------------------------|
| GET    | /admin/stats            | Admin JWT   | Platform statistics      |
| GET    | /admin/users            | Admin JWT   | List all users           |
| PATCH  | /admin/users/:id/role   | Admin JWT   | Change user role         |
| DELETE | /admin/users/:id        | Admin JWT   | Deactivate user          |

---

## Security Practices

- **Password hashing**: bcryptjs with salt rounds = 12
- **JWT**: Short-lived tokens (7d), verified on every protected request
- **RBAC**: Middleware enforces `user` vs `admin` roles at the route level
- **Rate limiting**: 100 req/15min globally; 20 req/15min on auth routes
- **Input sanitization**: express-validator sanitizes and normalizes all input
- **Helmet**: Sets security-related HTTP headers
- **CORS**: Restricted to configured origin
- **Body size limit**: `10kb` cap on JSON bodies to prevent DoS
- **Password regex**: Enforces uppercase, lowercase, and numeric characters

---

## Database Schema

### User
```
_id, name, email (unique), password (hashed), role (user|admin),
isActive, lastLogin, createdAt, updatedAt
```

### Task
```
_id, title, description, status (pending|in-progress|completed),
priority (low|medium|high), owner (ref: User), dueDate, tags[],
createdAt, updatedAt
```

**Indexes:**
- `User`: `{ email: 1 }`
- `Task`: `{ owner: 1, status: 1 }`, `{ owner: 1, createdAt: -1 }`

---

## Scalability Notes

This project is structured for horizontal scaling:

1. **Modular architecture** — controllers, routes, models, and middleware are fully decoupled; adding a new resource (e.g. `projects`) requires only new files, no changes to existing code.

2. **Stateless JWT auth** — no server-side sessions; any instance can verify any token, enabling load-balanced deployments.

3. **MongoDB connection pooling** — `maxPoolSize: 10` configured; safe to scale to multiple app instances.

4. **Redis (optional, included in docker-compose)** — can be wired in for: JWT blocklist/refresh token storage, rate-limit shared state across instances, response caching for read-heavy endpoints.

5. **Microservices-ready** — auth, tasks, and admin are logically separated and can be extracted into independent services if traffic demands.

6. **Docker + nginx** — production build uses multi-stage Docker, served via nginx with SPA routing and gzip compression.

7. **Logging** — Winston writes structured JSON logs to files; easy to pipe into ELK, Datadog, or CloudWatch.

---

## Environment Variables

| Variable       | Description                        | Default         |
|----------------|------------------------------------|-----------------|
| PORT           | Server port                        | 5000            |
| MONGODB_URI    | MongoDB connection string          | (required)      |
| JWT_SECRET     | Secret key for signing JWTs        | (required)      |
| JWT_EXPIRE     | Token expiry duration              | 7d              |
| NODE_ENV       | Environment (development/production)| development   |
| CLIENT_URL     | Allowed CORS origin                | http://localhost:3000 |
