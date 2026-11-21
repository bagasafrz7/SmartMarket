# PANDUAN DESIGN SYSTEM & UI/UX (CLEAN & NON-AI GENERATED)

Panduan ini mendefinisikan filosofi visual sistem agar tampil **bersih, fungsional, profesional**, dan terhindar dari kesan *"AI-generated template"* (seperti penggunaan gradien ungu berlebihan, floating card tanpa batas tegas, atau layout kasir yang tidak realistis).

---

## 1. Prinsip Utama Desain

1. **High Contrast & Crisp Borders:**
   - Gunakan garis pembatas halus yang presisi (`border border-slate-200 dark:border-slate-800`).
   - Hindari bayangan mengambang berlebihan (*drop shadow*) yang tidak natural. Gunakan `shadow-sm` untuk card atau tabel data.
2. **Kepadatan Informasi Retail (Data Density):**
   - Layar kasir dan tabel gudang membutuhkan efisiensi ruang tanpa membuang whitespace terlalu banyak (*compact padding* seperti `px-3 py-2`).
3. **Ergonomi Kasir (Keyboard-First POS):**
   - Kasir di dunia nyata tidak bergantung pada mouse. Sistem menyediakan shortcut keyboard lengkap:
     - `F2`: Fokus ke kotak pencarian barcode / nama produk.
     - `F4`: Buka pop-up pemilihan Diskon & Promo.
     - `F8`: Buka modal pembayaran / kalkulator kembalian.
     - `Esc`: Batalkan modal atau kosongkan keranjang.
     - `Enter`: Konfirmasi pembayaran & cetak struk nota.
4. **Palet Warna Profesional & Terarah:**
   - Hindari warna neon atau gradien pelangi.
   - Warna Netral: Slate (`slate-900`, `slate-700`, `slate-500`, `slate-100`).
   - Aksen Transaksi (Primary): Emerald (`emerald-600`) atau Deep Indigo (`indigo-600`).
   - Status Peringatan (PO / Stok Menipis): Amber (`amber-500`).
   - Status Bahaya / Void: Rose (`rose-600`).

---

## 2. Palet Warna Tailwind CSS

```javascript
// tailwind.config.js - Custom Theme Tokens
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a', // Primary buttons & checkout
          700: '#15803d',
          900: '#14532d',
        },
        surface: {
          DEFAULT: '#ffffff',
          subtle: '#f8fafc',
          muted: '#f1f5f9',
          border: '#e2e8f0',
        },
        sidebar: {
          bg: '#0f172a',    // Dark professional sidebar (Slate 900)
          active: '#1e293b',
          text: '#94a3b8',
          textActive: '#ffffff',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'], // Untuk barcode SKU & nomor nota
      }
    }
  }
}
```

---

## 3. Komponen Utama & Pola Layout

### 3.1 Layout Layar Kasir / Point of Sale (POS)
Layar POS dirancang dengan **Split View 2 Kolom**:
- **Kolom Kiri (60%):** Pencarian produk & grid katalog cepat dengan tombol barcode scan, filter kategori (Makanan, Minuman, Sembako, dll), dan kartu produk berukuran kompak.
- **Kolom Kanan (40%):** Keranjang belanja aktif (*Sticky Cart*):
  - Daftar item belanja dengan tombol `+` dan `-` kuantitas.
  - Baris Diskon: Terdapat tombol badge interaktif **`[+ Pilih Promo / Kupon]`** yang menampilkan potongan harga secara transparan.
  - Rincian Total: Subtotal, Diskon Promo, Pajak/Ppn (opsional), dan **Grand Total** dengan font tebal berukuran besar.
  - Tombol aksi utama: **`[F8] BAYAR SEKARANG`** warna hijau solid (`bg-emerald-600 hover:bg-emerald-700`).

### 3.2 Tabel Data Master & Laporan (Clean DataTables)
- Header tabel memiliki latar belakang netral (`bg-slate-50 text-slate-700 font-semibold uppercase text-xs`).
- Setiap baris memiliki *hover effect* halus (`hover:bg-slate-50/80 transition-colors`).
- Indikator stok barang menggunakan badge warna fungsional:
  - Stok > 10: `<span className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-800">Aman</span>`
  - Stok $\le$ Stok Minimal: `<span className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-800">Menipis</span>`
  - Stok = 0: `<span className="px-2 py-0.5 rounded-full text-xs bg-rose-100 text-rose-800">Habis</span>`

### 3.3 Modal Diskon & Promo
- Modal pop-up yang bersih menampilkan daftar promo yang sedang aktif saat ini.
- Dilengkapi tab:
  - **Daftar Diskon Otomatis:** Kartu promo persentase / nominal dengan keterangan syarat minimum belanja.
  - **Input Kode Kupon:** Input teks bersih dengan tombol "Terapkan Voucher".

### 3.4 Format Struk Nota Transaksi Kasir
- Tampilan cetak menggunakan layout monospaced yang rapi menyerupai kertas struk thermal 58mm / 80mm:
  - Nama & Alamat Toko Minimarket
  - Nomor Struk & Tanggal/Jam
  - Nama Kasir Bertugas
  - Garis Pembatas Putus-putus (`--------------------------------`)
  - Rincian Item (Qty x Harga = Subtotal)
  - Subtotal Belanja
  - Potongan Diskon Promo (Disertai nama diskon)
  - Grand Total
  - Tunai Diterima & Kembalian
  - Ucapan Terima Kasih
