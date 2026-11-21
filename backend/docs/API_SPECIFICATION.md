# SPESIFIKASI ENDPOINT RESTful API

Berikut daftar rute endpoint API yang disediakan oleh Backend NestJS, lengkap dengan proteksi peran (*RBAC Permissions*):

---

## 1. Modul Autentikasi (`/api/auth`)

| Method | Endpoint | Role Izin | Deskripsi |
|---|---|:---:|---|
| `POST` | `/api/auth/login` | Publik | Autentikasi staf, mengembalikan JWT Bearer Token |
| `GET` | `/api/auth/profile` | Autentikasi | Mengambil profil user yang sedang login beserta role-nya |
| `POST` | `/api/auth/logout` | Autentikasi | Mengakhiri sesi pengguna |

---

## 2. Modul Master Diskon & Promo (`/api/discounts`)

| Method | Endpoint | Role Izin | Deskripsi |
|---|---|:---:|---|
| `GET` | `/api/discounts` | `ADMIN` | Menampilkan seluruh master diskon dengan pagination & filter |
| `GET` | `/api/discounts/active` | `ADMIN`, `KASIR` | Menampilkan daftar promo yang aktif dan siap dipakai di POS |
| `GET` | `/api/discounts/check/:code` | `ADMIN`, `KASIR` | Memvalidasi kode kupon promo terhadap total belanja kasir |
| `POST` | `/api/discounts` | `ADMIN` | Membuat master diskon baru (% atau nominal, masa berlaku) |
| `PUT` | `/api/discounts/:id` | `ADMIN` | Memperbarui parameter diskon & kuota promo |
| `DELETE` | `/api/discounts/:id` | `ADMIN` | Menghapus atau menonaktifkan promo |

---

## 3. Modul Purchase Order & Pengadaan (`/api/purchase-orders`)

| Method | Endpoint | Role Izin | Deskripsi |
|---|---|:---:|---|
| `GET` | `/api/purchase-orders` | `ADMIN`, `GUDANG` | Riwayat PO dengan filter status (`DRAFT`, `PENDING`, `APPROVED`, dll) |
| `GET` | `/api/purchase-orders/:id` | `ADMIN`, `GUDANG` | Detail rincian pesanan PO dan supplier tujuan |
| `POST` | `/api/purchase-orders` | `ADMIN`, `GUDANG` | Membuat pengajuan PO baru (status awal: `DRAFT`) |
| `PUT` | `/api/purchase-orders/:id` | `ADMIN`, `GUDANG` | Mengubah item pesanan pada PO status draft |
| `PATCH` | `/api/purchase-orders/:id/submit` | `GUDANG` | Mengajukan PO ke Admin (status: `PENDING`) |
| `PATCH` | `/api/purchase-orders/:id/approve` | `ADMIN` | Otorisasi persetujuan PO oleh Administrator (status: `APPROVED`) |
| `PATCH` | `/api/purchase-orders/:id/reject` | `ADMIN` | Penolakan PO oleh Admin dengan catatan revisi |
| `GET` | `/api/purchase-orders/:id/pdf` | `ADMIN`, `GUDANG` | Menghasilkan dokumen cetak resmi Surat Pesanan PO |

---

## 4. Modul Penerimaan Barang / Goods Receipt (`/api/goods-receipts`)

| Method | Endpoint | Role Izin | Deskripsi |
|---|---|:---:|---|
| `GET` | `/api/goods-receipts` | `ADMIN`, `GUDANG` | Riwayat bukti penerimaan barang masuk |
| `POST` | `/api/goods-receipts` | `ADMIN`, `GUDANG` | Konfirmasi penerimaan barang fisik berdasarkan nomor PO (Stok bertambah otomatis) |
| `GET` | `/api/goods-receipts/:id` | `ADMIN`, `GUDANG` | Detail item barang yang diterima & nomor surat jalan |

---

## 5. Modul Penjualan Kasir / POS (`/api/sales`)

| Method | Endpoint | Role Izin | Deskripsi |
|---|---|:---:|---|
| `POST` | `/api/sales` | `ADMIN`, `KASIR` | Proses checkout belanja kasir (kalkulasi diskon, hitung kembalian, kurangi stok) |
| `GET` | `/api/sales` | `ADMIN`, `KASIR` | Riwayat transaksi kasir harian/shift |
| `GET` | `/api/sales/:id` | `ADMIN`, `KASIR` | Detail struk transaksi per nomor nota |
| `GET` | `/api/sales/:id/receipt` | `ADMIN`, `KASIR` | Data terformat untuk cetak nota printer thermal |
| `PATCH` | `/api/sales/:id/void` | `ADMIN` | Pembatalan nota transaksi belanja (otorisasi Admin, kembalikan stok) |

---

## 6. Modul Master Produk & Kategori (`/api/products`, `/api/categories`)

| Method | Endpoint | Role Izin | Deskripsi |
|---|---|:---:|---|
| `GET` | `/api/products` | Semua Role | Menampilkan katalog produk, harga jual, dan stok |
| `GET` | `/api/products/barcode/:code` | Semua Role | Pencarian cepat produk berdasarkan scan barcode |
| `POST` | `/api/products` | `ADMIN`, `GUDANG` | Menambah barang baru & generate barcode SKU |
| `PUT` | `/api/products/:id` | `ADMIN`, `GUDANG` | Mengubah informasi harga modal/jual dan batas stok |
| `DELETE` | `/api/products/:id` | `ADMIN`, `GUDANG` | Menghapus produk (*Soft Delete*) |
| `GET` | `/api/products/low-stock` | `ADMIN`, `GUDANG` | Filter barang yang mencapai batas stok minimum |

---

## 7. Modul Laporan & Finansial (`/api/reports`)

| Method | Endpoint | Role Izin | Deskripsi |
|---|---|:---:|---|
| `GET` | `/api/reports/dashboard` | `ADMIN` | Statistik omzet hari ini, transaksi, margin laba kotor |
| `GET` | `/api/reports/sales-summary` | `ADMIN` | Rekapitulasi penjualan per rentang tanggal |
| `GET` | `/api/reports/stock-movements` | `ADMIN`, `GUDANG` | Audit pergerakan keluar masuknya stok barang |
