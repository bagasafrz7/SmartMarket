import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tags,
  Percent,
  Truck,
  FileSpreadsheet,
  PackageCheck,
  History,
  Users,
  CornerDownLeft,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { getUserRole } from '../../utils/format';

interface MenuSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MenuItemEntry {
  key: string;
  label: string;
  path: string;
  description: string;
  category: string;
  icon: React.FC<{ className?: string }>;
  roles: string[];
}

const ALL_MENUS: MenuItemEntry[] = [
  {
    key: 'dashboard',
    label: 'Dashboard Analitik & Laba',
    path: '/dashboard',
    description: 'Ringkasan omzet harian, estimasi keuntungan, dan stok',
    category: 'Utama',
    icon: LayoutDashboard,
    roles: ['ADMIN'],
  },
  {
    key: 'pos',
    label: 'Kasir POS (Penjualan Kasir)',
    path: '/pos',
    description: 'Transaksi kasir, scan barcode, diskon & cetak struk nota',
    category: 'Transaksi',
    icon: ShoppingCart,
    roles: ['ADMIN', 'KASIR'],
  },
  {
    key: 'products',
    label: 'Master Produk & Barcode',
    path: '/products',
    description: 'Daftar katalog barang, harga beli, harga jual, dan stok',
    category: 'Master Data',
    icon: Package,
    roles: ['ADMIN', 'KASIR', 'GUDANG'],
  },
  {
    key: 'categories',
    label: 'Kategori Barang',
    path: '/categories',
    description: 'Kelompok kategori dan klasifikasi produk',
    category: 'Master Data',
    icon: Tags,
    roles: ['ADMIN', 'GUDANG'],
  },
  {
    key: 'suppliers',
    label: 'Supplier & Vendor Rekanan',
    path: '/suppliers',
    description: 'Daftar pemasok logistik dan kontak distributor',
    category: 'Master Data',
    icon: Truck,
    roles: ['ADMIN', 'GUDANG'],
  },
  {
    key: 'discounts',
    label: 'Master Diskon & Promo Kupon',
    path: '/discounts',
    description: 'Pengaturan promo persentase, nominal Rp, dan kupon',
    category: 'Master Data',
    icon: Percent,
    roles: ['ADMIN', 'KASIR'],
  },
  {
    key: 'purchase-orders',
    label: 'Purchase Order (Pengadaan Barang)',
    path: '/purchase-orders',
    description: 'Pengajuan belanja stok barang dan otorisasi PO admin',
    category: 'Logistik',
    icon: FileSpreadsheet,
    roles: ['ADMIN', 'GUDANG'],
  },
  {
    key: 'goods-receipts',
    label: 'Penerimaan Barang (Goods Receipt)',
    path: '/goods-receipts',
    description: 'Pengecekan fisik barang masuk dan penambahan stok gudang',
    category: 'Logistik',
    icon: PackageCheck,
    roles: ['ADMIN', 'GUDANG'],
  },
  {
    key: 'sales-history',
    label: 'Riwayat Transaksi & Nota Kasir',
    path: '/sales-history',
    description: 'Audit log penjualan, cetak ulang nota kasir',
    category: 'Laporan',
    icon: History,
    roles: ['ADMIN', 'KASIR'],
  },
  {
    key: 'users',
    label: 'Manajemen Pengguna & RBAC',
    path: '/users',
    description: 'Pengelolaan akun staf, peran Admin, Kasir, dan Gudang',
    category: 'Pengaturan',
    icon: Users,
    roles: ['ADMIN'],
  },
];

export const MenuSearchModal: React.FC<MenuSearchModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const role = getUserRole(user);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter berdasarkan role pengguna
  const accessibleMenus = useMemo(() => {
    return ALL_MENUS.filter((m) => m.roles.includes(role));
  }, [role]);

  // Filter berdasarkan query pencarian
  const filtered = useMemo(() => {
    if (!query.trim()) return accessibleMenus;
    const q = query.toLowerCase();
    return accessibleMenus.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q),
    );
  }, [query, accessibleMenus]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Keyboard navigation (Up, Down, Enter, Esc)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filtered.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          navigate(filtered[selectedIndex].path);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-10">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-slate-100 bg-white">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Ketik untuk mencari menu atau fitur..."
            className="w-full px-3 py-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-slate-100 rounded border border-slate-200 ml-2 shrink-0">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              Tidak ada menu yang sesuai dengan "{query}"
            </div>
          ) : (
            filtered.map((item, index) => {
              const isSelected = index === selectedIndex;
              const Icon = item.icon;
              return (
                <div
                  key={item.key}
                  onClick={() => {
                    navigate(item.path);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200/60'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold truncate">{item.label}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  {isSelected && (
                    <CornerDownLeft className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <span>↑↓ Pilih</span>
            <span>↵ Buka</span>
          </div>
          <span>SmartMarket Quick Jump</span>
        </div>
      </div>
    </div>
  );
};
