# Campus Complaint and Maintenance Management System
COMSATS University Islamabad, Sahiwal Campus
CSE-494 Software Project Management - Final Term (Fall 2026)

CampusCare: students submit complaints about campus facilities; the administrator views them, updates status and sees a summary.

## Scope (per exam limits)
- Modules (3): Authentication, Complaint Submission (student), Complaint Management and Summary (admin)
- Roles (2): student, admin
- Database: MongoDB (local), 2 collections: users, complaints
- No AI, external APIs, payment or cloud services. No extra features.

## Run locally
1. Install Node.js 18+ and MongoDB Community Server, and start MongoDB.
2. `cp .env.example .env`
3. `npm install`
4. `npm run seed`   (creates the admin account from .env)
5. `npm start`      (open http://localhost:3000)
6. `npm test`       (4 test cases, uses the local MongoDB)

Default admin: Admin ID `admin` / Admin@123 (change in .env before seeding).
Students sign in with their registration number (format FA23-BSE-059). Student and Admin sign in from separate panels on the first page.

## API
| Method | Path | Role |
|---|---|---|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| POST | /api/auth/logout | any |
| POST | /api/complaints | student |
| GET | /api/complaints/mine | student |
| GET | /api/complaints?status= | admin |
| PATCH | /api/complaints/:id/status | admin |
| GET | /api/complaints/summary | admin |
