# 🏫 EduTrack — School Management System

A full-stack web application for managing school operations: students, teachers, classes, grades, and attendance.

## 🔑 Default Admin Login
- **Email:** admin@edutrack.com
- **Password:** admin123

## ✅ Features

### Backend
- JWT Authentication (register, login, logout)
- Password reset via email link
- CRUD for Students, Teachers, Classes, Grades, Attendance
- File upload (profile avatars via Multer)
- Server-side validation on all inputs
- Role-based access control (admin / teacher / student)
- Environment variables via `.env`

### Frontend
- Protected routes with persistent login
- Dark / Light mode toggle (saved to localStorage)
- Dashboard with Charts (BarChart + PieChart via Recharts)
- Export data to CSV (all pages) and PDF (dashboard)
- Search & filter on Students, Teachers, Grades
- Full form validation with error messages
- Responsive design (mobile + desktop)
- Avatar upload from Profile page
- Bulk attendance recording per class per date

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Recharts, Vite |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| File Upload | Multer |
| Email | Nodemailer |

## 📦 Setup & Installation

### 1. Database
```bash
mysql -u root -p < backend/src/models/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # Fill in your DB credentials + JWT secret + email
npm install
npm run dev                 # Runs on http://localhost:5002
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env        # Set VITE_API_URL=http://localhost:5002/api
npm install
npm run dev                 # Runs on http://localhost:3002
```

## 🚀 Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel (connect GitHub repo, set VITE_API_URL env var) |
| Backend | Render (Web Service, start: `node server.js`) |
| Database | Railway MySQL or PlanetScale |

## 🔗 Live Demo
[https://edutrack.vercel.app](https://edutrack.vercel.app)
