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
export ADMIN_EMAIL=admin@example.com          # creates the first admin
export ADMIN_PASSWORD=choose-a-password
export JWT_SECRET=$(openssl rand -base64 48)  # without it, logins end when the server restarts
mvn spring-boot:run
```

`mvn test` runs the access-control tests against an in-memory database, so it does not need MySQL.

**2. Frontend** (http://localhost:3000)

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

## Access rules

Requests carry a JWT that lasts 30 minutes. The server checks the role and, where it matters, who owns the data.

| Who | May |
|---|---|
| Visitor | Browse the catalogue, register as a student or mentor, log in |
| Student | Enrol, see their own enrolments, get videos and notes of courses they enrolled in |
| Mentor | Create courses, change and remove only their own, see only their own enrolments and earnings |
| Admin | Manage categories, list users, remove mentors, see all enrolments, add admins |

Card details are never sent back by the API.

## Current limitations

This is a learning project, not a production system. Do not use it with real payments or real data:

- Payment is simulated, the server takes the amount the client sends, and card fields are stored unencrypted.
- Uploaded videos and notes are protected by random file names, not by a login check on the file itself.
- There is no rate limiting or refresh token.
