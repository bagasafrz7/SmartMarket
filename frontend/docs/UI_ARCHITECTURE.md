# ARSITEKTUR FRONTEND REACT VITE (FULL TYPESCRIPT)

Arsitektur antarmuka klien dirancang dengan struktur *Feature-Driven Architecture* untuk memastikan skalabilitas, kemudahan navigasi kode, dan pemisahan logika bisnis dari komponen tampilan.

---

## 1. Struktur Folder Frontend (`/frontend/src`)

```
frontend/
├── src/
│   ├── api/                  # Konfigurasi Axios instance, interceptors, dan client base
│   │   ├── client.ts         # Axios client dengan interceptor Bearer Token
│   │   └── endpoints.ts      # Konstanta URL rute API
│   │
│   ├── assets/               # Gambar, logo minimarket, favicon
│   │
│   ├── components/           # Komponen UI bersama (Reusable Components)
│   │   ├── ui/               # Button, Input, Modal, Card, Badge, Table, Dropdown
│   │   ├── layout/           # Navbar, Sidebar, PageHeader, DashboardLayout
│   │   ├── auth/             # ProtectedRoute, RoleGuard
│   │   └── pos/              # BarcodeScannerInput, CartList, DiscountModal, PaymentModal
│   │
│   ├── features/             # Modul berdasarkan domain bisnis
│   │   ├── auth/             # Halaman Login, form autentikasi, useAuth hook
│   │   ├── dashboard/        # Widget grafik omzet, laba kotor, ringkasan stok
│   │   ├── pos/              # Layar kasir Point of Sale (POS) interaktif
│   │   ├── products/         # Tabel produk, modal form tambah/edit, cetak barcode
│   │   ├── categories/       # Manajemen kategori & satuan barang
│   │   ├── suppliers/        # Manajemen supplier rekanan
│   │   ├── discounts/        # Manajemen master diskon, promo % & nominal, kuota
│   │   ├── purchase-orders/  # Pembuatan PO, approval workflow, cetak PDF PO
│   │   ├── goods-receipts/   # Form penerimaan barang fisik & input surat jalan
│   │   ├── sales-history/    # Riwayat nota kasir, filter tanggal, cetak struk
│   │   ├── users/            # Pengelolaan akun karyawan & penetapan role (RBAC)
│   │   └── reports/          # Laporan keuangan & rekap stok keluar-masuk
│   │
│   ├── hooks/                # Custom React hooks (useDebounce, useKeyboardShortcut, useBarcode)
│   │
│   ├── stores/               # Global State Management (Zustand)
│   │   ├── authStore.ts      # Sesi user, token JWT, role
│   │   └── posCartStore.ts   # State keranjang belanja POS, diskon aktif, kalkulasi
│   │
│   ├── types/                # Definisi Type & Interface TypeScript
│   │   ├── api.ts            # Tipe respons API standar & pagination
│   │   ├── auth.ts           # Tipe User, Role, Session
│   │   ├── product.ts        # Tipe Product, Category, Supplier
│   │   ├── discount.ts       # Tipe Discount & Promo
│   │   ├── po.ts             # Tipe PurchaseOrder & GoodsReceipt
│   │   └── sale.ts           # Tipe Sale, SaleItem, Payment
│   │
│   ├── utils/                # Fungsi bantuan (formatRupiah, formatDate, printReceipt)
│   │
│   ├── App.tsx               # Konfigurasi Router (React Router v7 / TanStack Router)
│   ├── main.tsx              # Entry point React
│   └── index.css             # Tailwind CSS directives & custom typography
├── index.html
├── tailwind.config.js        # Konfigurasi tema Tailwind CSS
├── tsconfig.json             # Konfigurasi compiler TypeScript
└── vite.config.ts            # Konfigurasi Vite bundler & alias path
```

---

## 2. Manajemen State Kasir (Zustand POS Cart Store)

Operasional kasir membutuhkan state lokal yang sangat cepat tanpa re-render yang membebani browser:

```typescript
// src/stores/posCartStore.ts
import { create } from 'zustand';
import { Product } from '../types/product';
import { Discount } from '../types/discount';

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

interface PosCartState {
  items: CartItem[];
  selectedDiscount: Discount | null;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  applyDiscount: (discount: Discount | null) => void;
  clearCart: () => void;
  
  // Getter kalkulasi
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getGrandTotal: () => number;
}

export const usePosCartStore = create<PosCartState>((set, get) => ({
  items: [],
  selectedDiscount: null,

  addItem: (product, quantity = 1) => {
    set((state) => {
      const existingIndex = state.items.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const updatedItems = [...state.items];
        const newQty = updatedItems[existingIndex].quantity + quantity;
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          quantity: newQty,
          subtotal: newQty * Number(product.sellingPrice),
        };
        return { items: updatedItems };
      }
      return {
        items: [
          ...state.items,
          { product, quantity, subtotal: quantity * Number(product.sellingPrice) },
        ],
      };
    });
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set((state) => ({
      items: state.items.map((item) =>
        item.product.id === productId
          ? { ...item, quantity, subtotal: quantity * Number(item.product.sellingPrice) }
          : item
      ),
    }));
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
    }));
  },

  applyDiscount: (discount) => set({ selectedDiscount: discount }),

  clearCart: () => set({ items: [], selectedDiscount: null }),

  getSubtotal: () => {
    return get().items.reduce((total, item) => total + item.subtotal, 0);
  },

  getDiscountAmount: () => {
    const subtotal = get().getSubtotal();
    const discount = get().selectedDiscount;
    if (!discount || subtotal < Number(discount.minPurchase)) return 0;

    if (discount.type === 'PERCENTAGE') {
      const calculated = (subtotal * Number(discount.value)) / 100;
      return discount.maxDiscount ? Math.min(calculated, Number(discount.maxDiscount)) : calculated;
    }
    return Number(discount.value);
  },

  getGrandTotal: () => {
    const subtotal = get().getSubtotal();
    const discountAmount = get().getDiscountAmount();
    return Math.max(0, subtotal - discountAmount);
  },
}));
```
