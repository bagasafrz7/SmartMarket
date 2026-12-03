import React, { useState, useEffect } from 'react';
import { LogOut, Clock, Menu, Search } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useSidebarStore } from '../../stores/sidebarStore';
import { getUserRole } from '../../utils/format';
import { MenuSearchModal } from './MenuSearchModal';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { toggleMobile } = useSidebarStore();
  const [time, setTime] = useState<string>(new Date().toLocaleTimeString('id-ID'));
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString('id-ID'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard shortcut ⌘K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const role = getUserRole(user);

  const getRoleBadge = (r?: string) => {
    switch (r) {
      case 'ADMIN':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
            ADMINISTRATOR
          </span>
        );
      case 'KASIR':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
            KASIR POS
          </span>
        );
      case 'GUDANG':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/70">
            PETUGAS GUDANG
          </span>
        );
      default:
        return null;
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'SM';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left Side: Mobile Menu Button & Search Pill */}
        <div className="flex items-center gap-3 flex-1 max-w-md">
          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={toggleMobile}
            aria-label="Buka menu navigasi"
            className="lg:hidden p-2 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Quick Search Bar (Pill style matching Optik Gama) */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="relative h-10 w-full max-w-sm rounded-full bg-slate-100/70 hover:bg-slate-100 border border-slate-200/60 pl-9 pr-3 text-xs sm:text-sm text-slate-400 hover:text-slate-600 transition flex items-center justify-between text-left group"
          >
            <div className="flex items-center gap-2 truncate">
              <Search className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition shrink-0" />
              <span className="truncate">Cari menu, produk, atau fitur...</span>
            </div>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-white rounded-md border border-slate-200 shadow-2xs shrink-0">
              <span className="text-xs">⌘</span>K
            </kbd>
          </button>
        </div>

        {/* Right Side: Clock, User Avatar, Role Badge, Logout */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {/* Live Clock Badge */}
          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-100/80 px-3 py-1.5 rounded-full border border-slate-200/60">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{time} WIB</span>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden md:block" />

          {/* User Info & Avatar */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-slate-800 leading-tight">
                {user?.name || 'Pengguna'}
              </div>
              <div className="flex justify-end mt-0.5">{getRoleBadge(role)}</div>
            </div>

            {/* Avatar Initials Circle */}
            <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {getInitials(user?.name)}
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              title="Keluar dari sistem"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <MenuSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};
