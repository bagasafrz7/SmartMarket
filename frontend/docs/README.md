# FRONTEND CLIENT (React + Vite + Tailwind CSS + TypeScript)

Antarmuka pengguna berbasis **React** dengan build tool **Vite**, bahasa **TypeScript** murni, dan styling **Tailwind CSS**. Dirancang dengan fokus pada tampilan bersih (*clean design*), kecepatan respon tinggi, dan ergonomi operasional kasir minimarket.

---

## 📚 Daftar Panduan Dokumentasi Frontend
- [Arsitektur UI, Routing & State Management](UI_ARCHITECTURE.md)
- [Design System & Panduan UI Non-AI Generated](DESIGN_SYSTEM.md)

---

## 🛠️ Stack Teknologi Frontend
- **Framework:** React 19 / 18 + Vite (TypeScript Strict)
- **Styling:** Tailwind CSS (Utility-First, Clean Modern Layouts)
- **State Management:** Zustand (Keranjang Belanja POS & Sesi Autentikasi)
- **Data Fetching & Cache:** TanStack Query (React Query v5) / Axios Client
- **Iconography:** Lucide React (`lucide-react`)
- **Dialogs & Modals:** Headless UI (`@headlessui/react`) / Custom Tailwind Dialogs
- **Alert & Toast:** SweetAlert2 / Sonner Toast Notifications

---

## 🚀 Petunjuk Setup Lokal

```bash
# 1. Pindah ke direktori frontend
cd frontend

# 2. Instalasi dependensi
npm install

# 3. Setup environment variable (URL API Backend)
cp .env.example .env

# 4. Jalankan aplikasi dalam mode development
npm run dev
```

Aplikasi frontend akan aktif di: `http://localhost:5173`
