# RANCANGAN SISTEM INFORMASI MINIMARKET
**Sistem Informasi Manajemen Minimarket, Purchase Order, Master Diskon, dan Kasir POS**

- **Mahasiswa:** Bagas Afrizal
- **NIM:** 231011400204
- **Kelas:** 07TPLE004
- **Mata Kuliah:** Pemrograman Web 2 (Semester 7)
- **Arsitektur:** Decoupled Architecture
  - **Backend API:** NestJS (Full TypeScript, Prisma ORM, MySQL)
  - **Frontend Client:** React + Vite (Full TypeScript, Tailwind CSS, Zustand)

---

## 1. Pemenuhan 11 Kriteria Tugas UAS

| No | Kriteria Ketentuan Dosen | Realisasi dalam Sistem |
|---|---|---|
| **1** | Topik Proyek yang dipilih | **Sistem Informasi Minimarket & Kasir Penjualan (SmartMarket POS)** |
| **2** | Opsi Tugas Akhir | Proyek aplikasi mandiri berbasis web khusus UAS |
| **3** | Minimal 3 CRUD pada 3 Fitur | **7 Fitur CRUD Lengkap:** <br>1. CRUD Master Produk & Barcode<br>2. CRUD Master Supplier & Kategori<br>3. CRUD Master Diskon & Promo<br>4. CRUD Purchase Order (PO) & Approval<br>5. CRUD Penerimaan Barang (Goods Receipt)<br>6. CRUD Transaksi Penjualan Kasir (POS)<br>7. CRUD Pengguna & RBAC |
| **4** | Minimal 3 Role | **3 Role Utama:** Administrator, Kasir, dan Petugas Gudang |
| **5** | Pengelolaan RBAC | Dynamic Role-Based Access Control menggunakan Guard & Decorator di NestJS dan Route Guards di React |
| **6** | Dokumentasi Detail (Word .docx) | Template dan draft laporan lengkap Bab I - V disiapkan di `docs/DOKUMENTASI_UAS.md` |
| **7** | Hosting Web & Subdomain | Target deploy di VPS (Ubuntu, Nginx, PM2, SSL Let's Encrypt) |
| **8** | Akun Demo di Dokumentasi | Tersedia akun `admin`, `kasir`, dan `gudang` dengan seeder otomatis |
| **9** | Penilaian Pekan 14 | Siap diuji secara live maupun lokal |
| **10** | Upload Source Code & SQL | Script export zip source code dan dump MySQL disiapkan |
| **11** | Format Penamaan File | `UAS_07TPLE004_231011400204_BAGAS-AFRIZAL` |

---

## 2. Arsitektur Teknis Sistem

```
┌────────────────────────────────────────────────────────┐
│               FRONTEND CLIENT (Vite + React)           │
│  - TypeScript strict mode                              │
│  - Tailwind CSS (Clean, Professional Minimalist UI)    │
│  - State: Zustand (Cart, Auth, Theme)                  │
│  - HTTP: Axios / TanStack Query                        │
│  - Lucide Icons & Headless UI                          │
└───────────────────────────▲────────────────────────────┘
                            │ RESTful JSON API + JWT Bearer
┌───────────────────────────▼────────────────────────────┐
│               BACKEND API (NestJS Framework)           │
│  - TypeScript strict mode                              │
│  - NestJS Modules, Controllers, Services               │
│  - Auth: Passport JWT + Custom RBAC Guards             │
│  - Validation: class-validator & class-transformer    │
│  - ORM: Prisma ORM (Type-safe database client)         │
│  - Swagger OpenAPI Documentation (`/api/docs`)        │
└───────────────────────────▲────────────────────────────┘
                            │ Prisma Client Query Engine
┌───────────────────────────▼────────────────────────────┐
│                    DATABASE (MySQL)                    │
│  - Relational schema dengan Foreign Keys & Indexing    │
│  - Mendukung transaksi ACID (Stok, Pembayaran, PO)     │
└────────────────────────────────────────────────────────┘
```

---

## 3. Modul Bisnis Utama

### 3.1 Modul Kasir / Point of Sale (POS)
- Input cepat berbasis keyboard shortcut & scan barcode.
- Keranjang belanja real-time (tambah, kurangi qty, hapus item).
- Integrasi **Master Diskon**: Kasir dapat memilih promo aktif dari modal pop-up atau memasukkan kode kupon.
- Kalkulator otomatis nominal uang tunai dan kembalian.
- Modal pembayaran multi-metode (Tunai / QRIS).
- Cetak struk nota belanja otomatis (format thermal printer / preview cetak rapi).

### 3.2 Modul Purchase Order (PO) & Pengadaan Gudang
- Deteksi otomatis barang yang mencapai batas stok minimum (*Low Stock Warning*).
- Pembuatan PO ke supplier tertentu dengan status:
  - `DRAFT`: Masih bisa diedit oleh staf gudang.
  - `PENDING`: Diajukan untuk approval Administrator.
  - `APPROVED`: Disetujui Admin, siap dicetak/dikirim ke supplier.
  - `REJECTED`: Ditolak Admin disertai catatan penolakan.
  - `RECEIVED`: Barang fisik tiba, stok barang otomatis di-update (*Goods Receipt*).

### 3.3 Modul Master Diskon & Promo
- Diskon Persentase (%) dengan opsi plafon batas maksimal rupiah.
- Diskon Nominal Tetap (Rp).
- Syarat minimal belanja (contoh: Diskon Rp 10.000 jika belanja minimal Rp 100.000).
- Periode tanggal promo aktif (*start_date* s/d *end_date*).
- Kuota penggunaan kupon belanja.

### 3.4 Modul Laporan & Analitik (Dashboard Admin)
- Rekapitulasi penjualan harian, mingguan, dan bulanan.
- Analitik omzet penjualan vs laba kotor (*Gross Margin*).
- Laporan riwayat pergerakan stok barang (*Stock Movement Audit*).
- Laporan pengeluaran belanja pengadaan (PO).
