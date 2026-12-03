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
  Store,
  ChevronLeft,
  HelpCircle,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useSidebarStore } from '../../stores/sidebarStore';
import { getUserRole } from '../../utils/format';

interface SidebarProps {
  variant?: 'desktop' | 'mobile';
}

export const Sidebar: React.FC<SidebarProps> = ({ variant = 'desktop' }) => {
  const { user } = useAuthStore();
  const { collapsed, toggleCollapsed, setMobileOpen } = useSidebarStore();
  const role = getUserRole(user);

  const isCollapsed = variant === 'desktop' && collapsed;

  const handleLinkClick = () => {
    if (variant === 'mobile') {
      setMobileOpen(false);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-full text-sm font-medium transition-all duration-150 ${
      isCollapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-3.5 py-2.5 w-full'
    } ${
      isActive
        ? 'bg-emerald-600 text-white font-semibold shadow-xs'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
    }`;

  const renderSectionHeader = (title: string) => {
    if (isCollapsed) {
      return <div className="h-2 border-t border-slate-100 my-2" />;
    }
    return (
      <div className="pt-3 pb-1 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
        {title}
      </div>
    );
  };

  const getInitials = (name?: string) => {
    if (!name) return 'SM';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <aside
      className={`flex flex-col h-full bg-white border-r border-slate-200/80 transition-all duration-200 select-none ${
        variant === 'desktop' ? (isCollapsed ? 'w-[72px]' : 'w-[260px]') : 'w-full'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
        {isCollapsed ? (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <Store className="w-5 h-5" />
          </div>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-xs shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-sm text-slate-900 tracking-tight block truncate">
                SmartMarket
              </span>
              <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider block">
                POS & Procurement
              </span>
            </div>
          </div>
        )}

        {/* Toggle Collapse Button on Desktop */}
        {variant === 'desktop' && !isCollapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label="Kecilkan sidebar"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {/* Menu Kasir POS (Admin & Kasir) */}
        {(role === 'ADMIN' || role === 'KASIR') && (
          <div className="pb-1">
            <NavLink
              to="/pos"
              onClick={handleLinkClick}
              title={isCollapsed ? 'Kasir POS (Penjualan)' : undefined}
              className={navLinkClass}
            >
              <ShoppingCart className={`w-4 h-4 shrink-0 ${isCollapsed ? '' : 'text-emerald-600'}`} />
              {!isCollapsed && <span>Kasir POS</span>}
            </NavLink>
          </div>
        )}

        {/* Dashboard Analitik (Hanya Admin) */}
        {role === 'ADMIN' && (
          <NavLink
            to="/dashboard"
            onClick={handleLinkClick}
            title={isCollapsed ? 'Dashboard & Laba' : undefined}
            className={navLinkClass}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Dashboard & Laba</span>}
          </NavLink>
        )}

        {/* Master Data */}
        {renderSectionHeader('Master Data')}

        <NavLink
          to="/products"
          onClick={handleLinkClick}
          title={isCollapsed ? 'Produk & Barcode' : undefined}
          className={navLinkClass}
        >
          <Package className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Produk & Barcode</span>}
        </NavLink>

        {(role === 'ADMIN' || role === 'GUDANG') && (
          <>
            <NavLink
              to="/categories"
              onClick={handleLinkClick}
              title={isCollapsed ? 'Kategori Barang' : undefined}
              className={navLinkClass}
            >
              <Tags className="w-4 h-4 shrink-0" />
              {!isCollapsed && <span>Kategori Barang</span>}
            </NavLink>
            <NavLink
              to="/suppliers"
              onClick={handleLinkClick}
              title={isCollapsed ? 'Supplier Rekanan' : undefined}
              className={navLinkClass}
            >
              <Truck className="w-4 h-4 shrink-0" />
              {!isCollapsed && <span>Supplier Rekanan</span>}
            </NavLink>
          </>
        )}

        {(role === 'ADMIN' || role === 'KASIR') && (
          <NavLink
            to="/discounts"
            onClick={handleLinkClick}
            title={isCollapsed ? 'Master Diskon & Promo' : undefined}
            className={navLinkClass}
          >
            <Percent className="w-4 h-4 shrink-0 text-amber-500" />
            {!isCollapsed && <span>Master Diskon & Promo</span>}
          </NavLink>
        )}

        {/* Logistik & Pengadaan */}
        {(role === 'ADMIN' || role === 'GUDANG') && (
          <>
            {renderSectionHeader('Logistik & Pengadaan')}
            <NavLink
              to="/purchase-orders"
              onClick={handleLinkClick}
              title={isCollapsed ? 'Purchase Order (PO)' : undefined}
              className={navLinkClass}
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0 text-sky-500" />
              {!isCollapsed && <span>Purchase Order (PO)</span>}
            </NavLink>
            <NavLink
              to="/goods-receipts"
              onClick={handleLinkClick}
              title={isCollapsed ? 'Penerimaan Barang' : undefined}
              className={navLinkClass}
            >
              <PackageCheck className="w-4 h-4 shrink-0 text-indigo-500" />
              {!isCollapsed && <span>Penerimaan Barang</span>}
            </NavLink>
          </>
        )}

        {/* Laporan & Riwayat */}
        {renderSectionHeader('Laporan')}
        <NavLink
          to="/sales-history"
          onClick={handleLinkClick}
          title={isCollapsed ? 'Riwayat Nota Penjualan' : undefined}
          className={navLinkClass}
        >
          <History className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Riwayat Nota Kasir</span>}
        </NavLink>

        {/* Pengaturan & User Management */}
        {role === 'ADMIN' && (
          <>
            {renderSectionHeader('Pengaturan')}
            <NavLink
              to="/users"
              onClick={handleLinkClick}
              title={isCollapsed ? 'Staf Pengguna & RBAC' : undefined}
              className={navLinkClass}
            >
              <Users className="w-4 h-4 shrink-0 text-violet-500" />
              {!isCollapsed && <span>Staf Pengguna & RBAC</span>}
            </NavLink>
          </>
        )}
      </nav>

      {/* Expand Button when Collapsed */}
      {isCollapsed && (
        <div className="flex justify-center py-2 border-t border-slate-100">
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label="Perbesar sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        </div>
      )}

      {/* Bottom Profile Section */}
      <div className={`p-3 border-t border-slate-100 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
        {isCollapsed ? (
          <div
            title={`${user?.name} (${role})`}
            className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center cursor-default"
          >
            {getInitials(user?.name)}
          </div>
        ) : (
          <div className="flex items-center gap-2.5 px-1 py-1">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-slate-800 truncate">{user?.name}</div>
              <div className="text-[10px] text-slate-400 font-medium capitalize truncate">
                Role: {role.toLowerCase()}
              </div>
            </div>
          </div>
        )}

        {!isCollapsed && (
          <div className="mt-2 pt-2 border-t border-slate-100/60 flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span className="flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Bantuan & Info</span>
            </span>
            <span className="font-mono text-[10px]">v1.0</span>
          </div>
        )}
      </div>
    </aside>
  );
};
