import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tags,
  Percent,
  Truck,
  FileSpreadsheet,
  PackageCheck,
  Users,
  History,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

export const Sidebar: React.FC = () => {
  const { user } = useAuthStore();
  const role = user?.role?.name;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
      isActive
        ? 'bg-emerald-600 text-white shadow-sm font-semibold'
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
    }`;

  return (
    <aside className="w-64 bg-slate-900 min-h-screen text-slate-300 flex flex-col border-r border-slate-800">
      <div className="p-4 border-b border-slate-800">
        <div className="text-xs uppercase tracking-wider font-semibold text-slate-400 px-2 mb-2">
          Menu Sistem
        </div>
        <div className="text-xs text-slate-500 px-2 font-mono">
          Peran: <span className="text-emerald-400 font-bold">{role}</span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {/* Menu Kasir POS - Bisa diakses Admin & Kasir */}
        {(role === 'ADMIN' || role === 'KASIR') && (
          <div className="pb-2">
            <NavLink to="/pos" className={navLinkClass}>
              <ShoppingCart className="w-4 h-4 text-emerald-400" />
              <span>Kasir POS (Penjualan)</span>
            </NavLink>
          </div>
        )}

        {/* Dashboard Admin */}
        {role === 'ADMIN' && (
          <NavLink to="/dashboard" className={navLinkClass}>
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard & Laba</span>
          </NavLink>
        )}

        {/* Master Data */}
        <div className="pt-3 pb-1 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Master Data
        </div>

        <NavLink to="/products" className={navLinkClass}>
          <Package className="w-4 h-4" />
          <span>Produk & Barcode</span>
        </NavLink>

        {(role === 'ADMIN' || role === 'GUDANG') && (
          <>
            <NavLink to="/categories" className={navLinkClass}>
              <Tags className="w-4 h-4" />
              <span>Kategori Barang</span>
            </NavLink>
            <NavLink to="/suppliers" className={navLinkClass}>
              <Truck className="w-4 h-4" />
              <span>Supplier Rekanan</span>
            </NavLink>
          </>
        )}

        {/* Master Diskon & Promo (Admin & Kasir) */}
        {(role === 'ADMIN' || role === 'KASIR') && (
          <NavLink to="/discounts" className={navLinkClass}>
            <Percent className="w-4 h-4 text-amber-400" />
            <span>Master Diskon & Promo</span>
          </NavLink>
        )}

        {/* Pengadaan & Gudang */}
        {(role === 'ADMIN' || role === 'GUDANG') && (
          <>
            <div className="pt-3 pb-1 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Logistik & Pengadaan
            </div>
            <NavLink to="/purchase-orders" className={navLinkClass}>
              <FileSpreadsheet className="w-4 h-4 text-sky-400" />
              <span>Purchase Order (PO)</span>
            </NavLink>
            <NavLink to="/goods-receipts" className={navLinkClass}>
              <PackageCheck className="w-4 h-4 text-indigo-400" />
              <span>Penerimaan Barang</span>
            </NavLink>
          </>
        )}

        {/* Transaksi & Riwayat */}
        <div className="pt-3 pb-1 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Laporan & Riwayat
        </div>
        <NavLink to="/sales-history" className={navLinkClass}>
          <History className="w-4 h-4" />
          <span>Riwayat Nota Penjualan</span>
        </NavLink>

        {/* User Management & RBAC (Hanya Admin) */}
        {role === 'ADMIN' && (
          <>
            <div className="pt-3 pb-1 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Pengaturan
            </div>
            <NavLink to="/users" className={navLinkClass}>
              <Users className="w-4 h-4 text-violet-400" />
              <span>Staf Pengguna & RBAC</span>
            </NavLink>
          </>
        )}
      </nav>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
        SmartMarket v1.0 • UNPAM
      </div>
    </aside>
  );
};
