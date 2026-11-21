# BACKEND API (NestJS + TypeScript)

Dokumentasi implementasi modul backend menggunakan framework **NestJS**, bahasa **TypeScript** murni, dan **Prisma ORM** dengan basis data MySQL.

---

## 📚 Daftar Panduan Dokumentasi Backend
- [Arsitektur & Struktur Modul NestJS](ARCHITECTURE.md)
- [Spesifikasi Endpoint RESTful API & Keamanan](API_SPECIFICATION.md)

---

## 🛠️ Stack Teknologi Backend
- **Framework:** NestJS 11.x
- **Language:** TypeScript 5.x (Strict Type Checking)
- **Database Client:** Prisma ORM 6.x
- **Authentication:** Passport.js + JWT Strategy (`@nestjs/jwt`, `@nestjs/passport`)
- **Password Hashing:** `bcrypt` (Salt Rounds: 10)
- **Validation:** `class-validator`, `class-transformer`
- **API Documentation:** Swagger OpenAPI (`@nestjs/swagger`)

---

## 🚀 Petunjuk Setup Lokal

```bash
# 1. Pindah ke direktori backend
cd backend

# 2. Instalasi dependensi
npm install

# 3. Setup file konfigurasi environment
cp .env.example .env

# 4. Sinkronisasi database Prisma
npx prisma db push
npx prisma db seed

# 5. Jalankan server dalam mode development
npm run start:dev
```

Server backend akan aktif di: `http://localhost:3000`  
Dokumentasi interaktif Swagger API: `http://localhost:3000/api/docs`
