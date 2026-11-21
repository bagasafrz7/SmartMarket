# PANDUAN PENYUSUNAN LAPORAN WORD & DEPLOYMENT VPS

Dokumen ini merupakan panduan lengkap penyusunan berkas laporan tugas akhir UAS dalam format Word (`.docx`) dan arsitektur deployment VPS mandiri sesuai instruksi perkuliahan.

---

## 1. Format Penamaan Pengumpulan UAS

Sesuai aturan dosen:
- **Format File Word:** `UAS_07TPLE004_231011400204_BAGAS-AFRIZAL.docx`
- **Format File Source Code & SQL:** `UAS_07TPLE004_231011400204_BAGAS-AFRIZAL.zip`
- **Tautan Upload Pengumpulan:** `siklik.id/5fWV3hcG`
- **Batas Waktu Penilaian:** Dimulai Pekan 14

---

## 2. Struktur Dokumen Word (.docx) Resmi

Berikut susunan bab dan isi laporan yang harus dicantumkan dalam dokumen Word:

### Halaman Judul / Cover
- Judul Proyek: **Sistem Informasi Manajemen Minimarket, Purchase Order, Master Diskon, dan Kasir POS Berbasis Web**
- Logo Universitas Pamulang
- Penyusun:
  - **Nama:** Bagas Afrizal
  - **NIM:** 231011400204
  - **Kelas:** 07TPLE004
  - **Program Studi:** Teknik Informatika
  - **Fakultas:** Ilmu Komputer, Universitas Pamulang
  - **Tahun Ajaran:** 2026/2027

### Halaman Informasi Live Demo & Akun Penguji
- **URL Website Live (VPS):** `https://minimarket-bagas.my.id` (atau IP/Domain VPS yang digunakan)
- **Tautan API Documentation (Swagger):** `https://api.minimarket-bagas.my.id/api/docs`
- **Tabel Akun Demo Penguji:**

| Peran (Role) | Email Login | Password Default | Area Akses Menu |
|---|---|---|---|
| **Administrator** | `admin@minimarket.com` | `admin123` | Seluruh Modul: Laba/Rugi, Approval PO, User RBAC, Master Diskon |
| **Kasir** | `kasir@minimarket.com` | `kasir123` | Antarmuka Kasir POS, Scan Barcode, Diskon Promo, Cetak Struk |
| **Petugas Gudang** | `gudang@minimarket.com` | `gudang123` | Pengadaan PO, Penerimaan Barang (Goods Receipt), Master Produk, Stok |

---

### Bab I: Deskripsi Aplikasi & Ruang Lingkup Fitur
1. **Latar Belakang:** Kebutuhan digitalisasi operasional retail, pencegahan selisih stok (*stock variance*), dan percepatan transaksi kasir.
2. **Tujuan Sistem:** Membangun platform kasir responsif dengan alur pengadaan barang formal (*Purchase Order*) dan manajemen promosi belanja.
3. **Deskripsi 7 Fitur CRUD:**
   - CRUD Master Produk & Barcode
   - CRUD Master Supplier & Kategori
   - CRUD Master Diskon & Kupon Promo
   - CRUD Purchase Order & Persetujuan Pengadaan
   - CRUD Penerimaan Barang (Goods Receipt)
   - CRUD Transaksi Penjualan Kasir (POS)
   - CRUD Manajemen Pengguna & RBAC

### Bab II: Role-Based Access Control (RBAC)
1. Penjelasan 3 Role: Administrator, Kasir, dan Petugas Gudang.
2. Matriks Hak Akses Modul Sistem.
3. Mekanisme Proteksi Token JWT dan Middleware Guard.

### Bab III: Perancangan Sistem & Database
1. Alur Transaksi Kasir POS (Flowchart).
2. Alur Pengadaan Barang Purchase Order (Flowchart).
3. Entity Relationship Diagram (ERD).
4. Kamus Data Tabel Basis Data (Field, Tipe Data, Keterangan).

### Bab IV: Implementasi Antarmuka (Screenshot Aplikasi)
*(Lampirkan tangkapan layar antarmuka bersih sistem)*:
1. Layar Login Multi-Role.
2. Dashboard Administrator (Grafik Laba & Omzet).
3. Halaman Master Produk & Label Barcode.
4. Halaman Pembuatan Purchase Order & Otorisasi Approval Admin.
5. Halaman Penerimaan Barang Gudang.
6. Halaman Kasir / Point of Sale (POS) dengan Modal Diskon & Kalkulator Kembalian.
7. Tampilan Cetak Struk Nota Belanja Kasir.
8. Halaman Manajemen Diskon Promosi.

### Bab V: Penutup & Petunjuk Instalasi Mandiri
- Kesimpulan dan saran pengembangan fitur masa depan (misal integrasi payment gateway MIDTRANS).
- Petunjuk menjalankan aplikasi secara lokal dan instruksi impor file SQL.

---

## 3. Panduan Deployment ke VPS (Ubuntu + Nginx + PM2 + MySQL)

Dengan memilih deployment VPS, sistem memiliki kontrol performa penuh, fleksibilitas tinggi, dan URL domain/subdomain profesional:

### Langkah 1: Persiapan Server VPS
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx mysql-server git curl ufw
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2 pnpm
```

### Langkah 2: Setup Database MySQL di VPS
```sql
CREATE DATABASE minimarket_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'minimarket_user'@'localhost' IDENTIFIED BY 'StrongPassword123!';
GRANT ALL PRIVILEGES ON minimarket_db.* TO 'minimarket_user'@'localhost';
FLUSH PRIVILEGES;
```

### Langkah 3: Build & Jalankan Backend NestJS
```bash
cd /var/www/minimarket/backend
npm install
npx prisma migrate deploy
npm run build
pm2 start dist/main.js --name "minimarket-backend"
pm2 save
```

### Langkah 4: Build Frontend React Vite & Nginx Static Hosting
```bash
cd /var/www/minimarket/frontend
npm install
npm run build
# Hasil build ada di folder /var/www/minimarket/frontend/dist
```

### Langkah 5: Konfigurasi Nginx Reverse Proxy
```nginx
server {
    listen 80;
    server_name minimarket.yourdomain.com;

    # Frontend React Vite
    location / {
        root /var/www/minimarket/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Backend NestJS API
    location /api/ {
        proxy_pass http://localhost:3000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Langkah 6: Pasang Sertifikat SSL Gratis (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d minimarket.yourdomain.com
```
