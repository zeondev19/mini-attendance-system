# 🚀 Quick Start Guide - Mini Attendance System

## Prerequisites

- ✅ Docker Desktop (sedang download)
- Node.js (optional, untuk development)

## 🎯 Langkah-langkah Setup

### 1. Setelah Docker Desktop Terinstall

Restart komputer setelah instalasi Docker Desktop, lalu buka terminal dan verifikasi:

```bash
docker --version
docker compose version
```

### 2. Start Semua Services

Dari root directory project, jalankan:

```bash
docker compose up --build
```

Ini akan:

- ✅ Membuat database MySQL dan tabel-tabel (otomatis via `docker/init.sql`)
- ✅ Start Redis untuk caching
- ✅ Build dan start 3 microservices (Auth, Attendance, Report)
- ✅ Start Frontend React

**Tunggu sampai semua services healthy** (sekitar 1-2 menit)

### 3. Seed Database dengan Data Test

Buka terminal baru (biarkan docker compose tetap jalan), lalu:

**Windows:**

```bash
cd docker
seed.bat docker
```

**Linux/Mac:**

```bash
cd docker
chmod +x seed.sh
./seed.sh docker
```

Ini akan membuat:

- 6 user test (admin, manager, 4 employees)
- Data attendance untuk 7 hari terakhir
- Summary reports

### 4. Akses Aplikasi

| Service            | URL                   | Keterangan             |
| ------------------ | --------------------- | ---------------------- |
| **Frontend**       | http://localhost      | UI utama               |
| **Auth API**       | http://localhost:3001 | Authentication service |
| **Attendance API** | http://localhost:3002 | Check-in/out service   |
| **Report API**     | http://localhost:3003 | Report generation      |

### 5. API Documentation (Swagger)

Setelah services jalan, akses dokumentasi interaktif:

- Auth Service: http://localhost:3001/api-docs
- Attendance Service: http://localhost:3002/api-docs
- Report Service: http://localhost:3003/api-docs

**Swagger UI** memungkinkan Anda test API langsung dari browser!

## 👤 Test Users

Semua user menggunakan password: `password123`

| Email                         | Role     | Keterangan            |
| ----------------------------- | -------- | --------------------- |
| admin@attendance.com          | admin    | Full access           |
| manager@attendance.com        | manager  | View all reports      |
| john.doe@attendance.com       | employee | Regular employee      |
| jane.smith@attendance.com     | employee | Has some late records |
| bob.johnson@attendance.com    | employee | Has early leaves      |
| alice.williams@attendance.com | employee | Mixed attendance      |

## 🧪 Test Flow

### 1. Login

```bash
POST http://localhost:3001/api/auth/login
{
  "email": "john.doe@attendance.com",
  "password": "password123"
}
```

Response akan berisi `token` - simpan untuk request berikutnya.

### 2. Check-in

```bash
POST http://localhost:3002/api/attendance/check-in
Headers: Authorization: Bearer <token>
```

### 3. Check-out

```bash
POST http://localhost:3002/api/attendance/check-out
Headers: Authorization: Bearer <token>
```

### 4. View Reports

```bash
GET http://localhost:3003/api/reports/summary?startDate=2024-11-01&endDate=2024-11-08
Headers: Authorization: Bearer <token>
```

### 5. Export to CSV

```bash
GET http://localhost:3003/api/reports/export?startDate=2024-11-01&endDate=2024-11-08&format=csv
Headers: Authorization: Bearer <token>
```

## 🔧 Environment Variables

File `.env` sudah dikonfigurasi dengan:

- ✅ Database credentials (MySQL)
- ✅ Redis configuration
- ✅ JWT secret key (secure random 128 chars)
- ✅ Service ports
- ✅ Logging level

**Untuk production:** Ganti `JWT_SECRET` dengan value baru:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 📊 Health Checks

Verifikasi semua services running:

```bash
# Auth Service
curl http://localhost:3001/api/auth/health

# Attendance Service
curl http://localhost:3002/api/attendance/health

# Report Service
curl http://localhost:3003/api/reports/health
```

Response: `{"status":"healthy","timestamp":"..."}`

## 🛑 Stop Services

```bash
# Stop tapi keep data
docker compose down

# Stop dan hapus semua data
docker compose down -v
```

## 🐛 Troubleshooting

### Services tidak start

```bash
# Check logs
docker compose logs

# Check specific service
docker compose logs auth-service
docker compose logs mysql
```

### Database connection error

```bash
# Restart MySQL
docker compose restart mysql

# Check MySQL logs
docker compose logs mysql
```

### Port sudah dipakai

Edit `.env` dan ganti port yang conflict, lalu:

```bash
docker compose down
docker compose up --build
```

## 📝 Notes

1. **Database Migration:** Otomatis via `docker/init.sql` saat MySQL container start
2. **JWT Secret:** Sudah di-generate secure random key di `.env`
3. **API Docs:** Built-in Swagger UI, tidak perlu setup tambahan
4. **Seed Data:** Optional, tapi recommended untuk testing
5. **Frontend:** React app dengan Vite, hot reload enabled

## 🎉 Ready to Test!

Setelah semua jalan, buka http://localhost dan login dengan salah satu test user!
