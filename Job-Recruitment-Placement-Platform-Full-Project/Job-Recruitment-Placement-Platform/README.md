# Job Recruitment and Placement Management Platform

A full-stack portfolio project built with Java 17, Spring Boot, Spring Data JPA,
MySQL, React and Vite.

## Features
- Student and company registration/login
- BCrypt password hashing
- Browse and search active job postings
- Company job creation, editing and deletion API
- Student job applications and application status tracking
- Company application review and status update API
- Responsive React interface

## Project structure
- `backend/` — Spring Boot REST API
- `frontend/` — React + Vite web application
- `database/schema.sql` — MySQL database creation script
- `screenshots/` — add project screenshots here

## Requirements
- JDK 17+
- Maven 3.8+
- MySQL 8+
- Node.js 20+ and npm

## Run the backend
1. Start MySQL.
2. Run `database/schema.sql` in MySQL Workbench (or let the JDBC URL create the database).
3. Open `backend/src/main/resources/application.properties`.
4. Set your MySQL username and password.
5. In a terminal, enter the `backend` directory and run:

   ```bash
   mvn spring-boot:run
   ```

The API will run at `http://localhost:8080`.

## Run the frontend
Open a second terminal, enter the `frontend` directory and run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Main API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register student/company |
| POST | `/api/auth/login` | Login |
| GET | `/api/jobs` | List active jobs |
| GET | `/api/jobs/{id}` | Get one job |
| POST | `/api/jobs?companyId={id}` | Create job |
| PUT | `/api/jobs/{id}?companyId={id}` | Update own job |
| DELETE | `/api/jobs/{id}?companyId={id}` | Delete own job |
| GET | `/api/jobs/company/{companyId}` | Company's jobs |
| POST | `/api/applications/job/{jobId}` | Apply to a job |
| GET | `/api/applications/student/{studentId}` | Student applications |
| GET | `/api/applications/job/{jobId}?companyId={id}` | Applications for a company job |
| PATCH | `/api/applications/{applicationId}/status?companyId={id}` | Update application status |

## Demo registration payload
```json
{
  "name": "Student One",
  "email": "student@example.com",
  "password": "ChangeMe123!",
  "phone": "9876543210",
  "role": "STUDENT"
}
```

For a company account, use `"role": "COMPANY"`.

## Important security limitations
This is a learning/portfolio starter, not production-ready software. The API currently
permits requests without authenticated sessions or JWTs, and the frontend stores the
logged-in user profile in localStorage. The backend checks some supplied user IDs for
ownership, but callers can forge those IDs. Before public deployment, implement JWT or
secure session authentication, server-side role-based authorization, stronger validation,
rate limiting, HTTPS, secrets via environment variables, and appropriate privacy controls.
Do not use real personal data or expose this demo API publicly as-is.
