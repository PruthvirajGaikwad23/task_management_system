# TeamFlow Lite - Full Stack Task Management System

![CI Pipeline](https://github.com/PruthvirajGaikwad23/task_management_system/actions/workflows/ci.yml/badge.svg)

A full-stack task management system with role-based access control, JWT authentication, MySQL persistence, Dockerized services, and GitHub Actions CI.

---

## Tech Stack

### Backend
- Java 17
- Spring Boot 3.3.10
- Spring Data JPA
- Spring Security
- JWT (jjwt)
- MySQL 8

### Frontend
- React + Vite
- React Router
- Axios
- Bootstrap 5

### DevOps
- Docker + Docker Compose
- GitHub Actions CI

---

## Project Structure

```text
task_management_system/
├── backend/
│   ├── src/main/java/com/pruthviraj/backend/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── exception/
│   │   ├── model/
│   │   ├── repository/
│   │   ├── security/
│   │   └── service/
│   ├── src/main/resources/
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   ├── Dockerfile
│   └── package.json
├── .github/workflows/ci.yml
├── docker-compose.yml
├── .env
└── .env.example
```

---

## Core Features

### Authentication and Authorization
- User registration and login with JWT token
- Role-based access control: **ADMIN** has full access, **USER** has restricted access based on assignment and ownership rules

### User Management
- List all users (ADMIN only)
- Get user by id (ADMIN or self)
- Deactivate user (ADMIN only)

### Task Management
- Create, update, delete tasks
- Assign tasks to users
- Track task creator and assignee
- Filter tasks by status and assigned user

### Dashboard and UX
- Role-aware dashboard behavior
- Loading, empty, and error states
- Field-level form validation

---

## Screenshots

### Login Page
<img src="images/login_page.png" width="500"/>

### Register Page
<img src="images/register_page.png" width="500"/>

### Dashboard
<img src="images/dashboard_page.png" width="850"/>

### User Management Page
<img src="images/user_management_page.png" width="850"/>

### New Task Modal
<img src="images/new_task.png" width="400"/>

### Edit Task Modal
<img src="images/edit_task.png" width="400"/>

---

## Backend Setup (Local)

### Prerequisites
- Java 17+
- MySQL 8.0

### Run Backend

Windows:

```bash
cd backend
mvnw.cmd spring-boot:run
```

Mac/Linux:

```bash
cd backend
./mvnw spring-boot:run
```

Backend URL:
- http://localhost:3002/api
- Health: http://localhost:3002/api/health

---

## Frontend Setup (Local)

### Prerequisites
- Node.js 20+

### Run Frontend

```bash
cd frontend
npm ci
npm run dev
```

Frontend URL:
- http://localhost:5173

---

## Run with Docker

### Prerequisites
- Docker Desktop

### Environment File

Copy `.env.example` to `.env` and fill values:

```bash
cp .env.example .env
```

Windows PowerShell alternative:

```powershell
Copy-Item .env.example .env
```

### Start All Services

```bash
docker compose --env-file .env up --build -d
```

| Service | URL |
|---|---|
| Frontend | http://localhost:4173 |
| Backend | http://localhost:8080 |
| Health | http://localhost:8080/api/health |
| MySQL (host) | localhost:3307 |

### Stop Services

```bash
docker compose --env-file .env down
```

### Stop and Remove DB Volume

```bash
docker compose --env-file .env down -v
```

---

## API Overview

Base URL (local backend):
- http://localhost:3002/api

Base URL (docker backend):
- http://localhost:8080/api

For full sample payloads and test order, see:
- [backend_api_test_guide.md](backend_api_test_guide.md)

### Auth APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |

### Task APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | Get tasks (supports `status`, `assignedTo`) |
| POST | /api/tasks | Create task |
| GET | /api/tasks/{id} | Get task by id |
| PUT | /api/tasks/{id} | Update task |
| DELETE | /api/tasks/{id} | Delete task |

### User APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/users | ADMIN | Get all users |
| GET | /api/users/{id} | ADMIN or SELF | Get user by id |
| PATCH | /api/users/{id}/deactivate | ADMIN | Deactivate user |

### Error Response Format

```json
{
  "timestamp": "2026-03-29T10:00:00",
  "status": 400,
  "message": "Validation failed",
  "errors": {
    "title": ["Title is required"]
  }
}
```

---

## Environment Variables

| Variable | Description |
|---|---|
| MYSQL_ROOT_PASSWORD | MySQL root password |
| MYSQL_HOST_PORT | Host port mapped to MySQL container (default 3307) |
| JWT_SECRET | JWT signing key |
| JWT_EXPIRATION_MS | JWT token expiry in ms |
| SEED_ADMIN_EMAIL | Seeded admin email |
| SEED_ADMIN_PASSWORD | Seeded admin password |
| SEED_ADMIN_NAME | Seeded admin display name |
| VITE_API_URL | Frontend API base URL for Docker build |

---

## CI/CD (GitHub Actions)

Workflow file:
- `.github/workflows/ci.yml`

Pipeline runs on push and pull request to `main` and includes:
- Backend Build and Test
- Frontend Build
- Docker Image Build

---

## Default Admin User

Default values (can be changed in `.env`):

| Email | Password | Role |
|---|---|---|
| admin@teamflow.com | Admin@123 | ADMIN |

---

## Security Notes
- Do not commit real secrets in source control.
- Keep `.env` out of Git.
- Use repository secrets if you later add deployment workflows.

---

## Useful Commands

Backend verify:

```bash
cd backend
./mvnw clean verify
```

Windows backend verify:

```powershell
cd backend
.\mvnw.cmd clean verify
```

Frontend build:

```bash
cd frontend
npm run build
```

Docker:

```bash
docker compose --env-file .env config
docker compose --env-file .env up --build -d
docker compose --env-file .env down
```
