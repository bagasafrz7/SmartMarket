# ARSITEKTUR BACKEND NESTJS (FULL TYPESCRIPT)

Arsitektur backend dirancang dengan pola modular berbasis prinsip Domain-Driven Design (DDD) dan *Separation of Concerns* (SoC). Setiap domain fitur memiliki Modul, Controller, Service, DTO, dan Entities tersendiri.

---

## 1. Struktur Folder Backend (`/backend/src`)

```
backend/
├── prisma/
│   ├── schema.prisma         # Definisi model basis data & relasi
│   └── seed.ts               # Seeder data awal (Roles, Users, Kategori, Produk, Promo)
├── src/
│   ├── common/               # Komponen lintas modul
│   │   ├── decorators/       # @Roles(), @CurrentUser()
│   │   ├── dto/              # PaginationDto, BaseResponseDto
│   │   ├── filters/          # HttpExceptionFilter (Standard format error JSON)
│   │   ├── guards/           # JwtAuthGuard, RolesGuard
│   │   └── interceptors/     # TransformResponseInterceptor
│   │
│   ├── modules/              # Modul fungsional bisnis
│   │   ├── auth/             # Login, register internal, refresh token, profil
│   │   ├── users/            # CRUD User, aktivasi/deaktivasi akun staf
│   │   ├── roles/            # Data role & permissions
│   │   ├── categories/       # CRUD Kategori produk
│   │   ├── suppliers/        # CRUD Supplier rekanan
│   │   ├── products/         # CRUD Produk, barcode generator, tracking stok
│   │   ├── discounts/        # CRUD Diskon, validasi voucher promo
│   │   ├── purchase-orders/  # Pembuatan PO, status lifecycle, approval admin
│   │   ├── goods-receipts/   # Penerimaan barang fisik & update stok otomatis
│   │   ├── sales/            # POS Checkout kasir, kalkulasi diskon, nota struk
│   │   └── reports/          # Analitik laba/rugi, penjualan, audit stok
│   │
│   ├── prisma/
│   │   ├── prisma.module.ts  # Modul penyedia Prisma Client global
│   │   └── prisma.service.ts # Service lifecycle Prisma (connect, disconnect)
│   │
│   ├── app.module.ts         # Root module pendaftaran seluruh fitur
│   └── main.ts               # Entry point aplikasi NestJS (CORS, Swagger, ValidationPipe)
├── tsconfig.json             # Konfigurasi compiler TypeScript
└── package.json
```

---

## 2. Pola Penanganan Request (Request Lifecycle)

```mermaid
flowchart LR
    ClientReq([Request Client]) --> CORS[CORS Check]
    CORS --> GlobalPipes[ValidationPipe: class-validator]
    GlobalPipes --> JwtGuard[JwtAuthGuard: Validasi Token]
    JwtGuard --> RolesGuard[RolesGuard: Cek Role @Roles]
    RolesGuard --> Controller[NestJS Controller]
    Controller --> Service[Business Logic Service]
    Service --> Prisma[Prisma ORM Client]
    Prisma --> MySQL[(Basis Data MySQL)]
    MySQL --> Prisma
    Prisma --> Service
    Service --> Interceptor[TransformResponseInterceptor]
    Interceptor --> ClientRes([Response JSON Standar])
```

---

## 3. Format Respons JSON Standar

Semua endpoint API menghasilkan struktur respons yang konsisten untuk memudahkan integrasi dengan React Frontend:

### Respons Berhasil (Success)
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Data berhasil diambil",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 54,
    "totalPages": 6
  }
}
```

### Respons Gagal (Error)
```json
{
  "statusCode": 403,
  "success": false,
  "message": "Akses ditolak: Anda tidak memiliki izin untuk mengakses fitur ini",
  "error": "ForbiddenException",
  "timestamp": "2026-11-21T06:05:00.000Z",
  "path": "/api/discounts"
}
```
