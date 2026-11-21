# SmartMarket - Sistem Informasi Minimarket & POS

Aplikasi Sistem Informasi Manajemen Minimarket, Purchase Order, Master Diskon, dan Kasir (Point of Sale) berbasis arsitektur decoupled modern:
- **Backend (BE):** [NestJS](backend/) (Full TypeScript + Prisma ORM + JWT RBAC)
- **Frontend (FE):** [React + Vite](frontend/) (Full TypeScript + Tailwind CSS + Zustand)
- **Dokumentasi Proyek & UAS:** [Dokumentasi Lengkap](docs/)

---

## 📂 Struktur Repositori

```
├── backend/                  # NestJS Backend API (TypeScript)
│   ├── docs/                 # Dokumentasi Arsitektur Backend & API
│   │   ├── ARCHITECTURE.md   # Struktur Modul NestJS, Guard, DTO, Prisma
│   │   ├── API_SPECIFICATION.md # Daftar Endpoint RESTful API & Swagger
│   │   └── README.md         # Petunjuk Menjalankan Backend
│   └── (source code backend)
│
├── frontend/                 # React + Vite Frontend (TypeScript)
│   ├── docs/                 # Dokumentasi Frontend & UI/UX
│   │   ├── UI_ARCHITECTURE.md # Struktur Komponen, State, Routing, API Client
│   │   ├── DESIGN_SYSTEM.md  # Panduan UI Bersih (Non-AI Generated) & POS Ergonomics
│   │   └── README.md         # Petunjuk Menjalankan Frontend
│   └── (source code frontend)
│
└── docs/                     # Dokumentasi Resmi Proyek UAS Pemrograman Web 2
    ├── RANCANGAN_SISTEM.md   # Dokumen Perancangan Lengkap & Kriteria UAS
    ├── DATABASE_SCHEMA.md    # Skema Relasi Database (MySQL) & Prisma Schema
    ├── RBAC_AND_ROLES.md     # Matriks Hak Akses (Admin, Kasir, Gudang)
    └── DOKUMENTASI_UAS.md    # Template Laporan Word (.docx) & Panduan Deploy VPS
```

---

## 👤 Informasi Mahasiswa
- **Nama:** Bagas Afrizal
- **NIM:** 231011400204
- **Kelas:** 07TPLE004
- **Mata Kuliah:** Pemrograman Web 2
- **Kampus:** Universitas Pamulang (UNPAM)
- **Format Penamaan Akhir:** `UAS_07TPLE004_231011400204_BAGAS-AFRIZAL`
