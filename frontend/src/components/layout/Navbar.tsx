import React from 'react';
import { LogOut, Store, Clock } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const [time, setTime] = React.useState<string>(new Date().toLocaleTimeString('id-ID'));

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString('id-ID'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">ADMINISTRATOR</span>;
      case 'KASIR':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">KASIR POS</span>;
      case 'GUDANG':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">PETUGAS GUDANG</span>;
      default:
        return null;
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-slate-900 font-semibold text-lg tracking-tight">
          <div className="p-1.5 bg-emerald-600 rounded-lg text-white">
            <Store className="w-5 h-5" />
          </div>
          <span>SmartMarket <span className="text-emerald-600 text-sm font-medium">POS & Inventory</span></span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>{time} WIB</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-medium text-slate-900">{user?.name}</div>
            <div className="flex justify-end mt-0.5">{getRoleBadge(user?.role?.name)}</div>
          </div>

          <button
            onClick={logout}
            title="Keluar dari sistem"
            className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-200"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
