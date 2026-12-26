<img src=".github/banner.svg" alt="Shiksha Setu: Learning management system for Admin, Mentor and Student" width="100%"/>

# Shiksha Setu - Online Course Management System

A learning management system with three roles. Students enrol in courses, mentors publish them as sections and video lessons, and admins manage categories and users.

**[Live demo](https://shiksha-setu-one.vercel.app)**: runs in your browser with sample data. Sign in with one click as a student, mentor or admin.

## What you can do

| Role | Features |
|---|---|
| Student | Browse and search courses, enrol (free, or paid with a simulated payment), watch lessons, download notes, see enrolled courses |
| Mentor | Create courses with thumbnail and notes, add sections and video lessons, remove courses, see enrolments and earnings, edit profile |
| Admin | Manage categories, view mentors, students and enrolments, remove mentors |

## Tech stack

- **Backend:** Java 17, Spring Boot, Spring Security, Spring Data JPA, JWT, MySQL, Swagger UI
- **Frontend:** React and Vite, plain CSS

## Project structure

```
shiksha-setu-backend/    REST API, with a Postman collection
shiksha-setu-frontend/   React app
```

## Run the full app

You need Java 17, Maven, Node.js 20 or newer and MySQL.

**1. Backend** (port 8080; the database is created on first run)

```bash
cd shiksha-setu-backend
export DB_PASSWORD=your_mysql_password
export JWT_SECRET=$(openssl rand -base64 48)   # optional for local runs
mvn spring-boot:run
```

**2. Create the first admin**

```bash
curl -X POST http://localhost:8080/api/user/admin/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Admin","lastName":"User","emailId":"admin@example.com","password":"choose-a-password"}'
```

**3. Frontend** (http://localhost:3000)

```bash
cd shiksha-setu-frontend
npm install
npm run dev
```

API documentation: http://localhost:8080/swagger-ui/index.html

## Try it without a backend

```bash
cd shiksha-setu-frontend
npm install
npm run demo
```

Demo mode answers the same API calls inside the browser, with made-up sample data. One-click logins for Student, Mentor and Admin are on the login page. `npm run build:demo` produces a static site.

## Current limitations

This is a learning project, not a production system. Payment is simulated, and the API does not yet restrict endpoints by role, so do not deploy the backend with real data.
