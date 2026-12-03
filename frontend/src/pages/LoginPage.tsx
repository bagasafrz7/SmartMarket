import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Lock, Mail, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import api from '../api/client';
import { useAuthStore } from '../stores/authStore';
import { getUserRole } from '../utils/format';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const [email, setEmail] = useState<string>('admin@minimarket.com');
  const [password, setPassword] = useState<string>('admin123');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await api.post('/auth/login', { email, password });
      setAuth(res.data.user, res.data.accessToken);

      // Redirect berdasarkan role
      const role = getUserRole(res.data.user);
      if (role === 'KASIR') {
        navigate('/pos');
      } else if (role === 'GUDANG') {
        navigate('/purchase-orders');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Login gagal, periksa email & password Anda');
    } finally {
      setLoading(false);
    }
  };

  const selectDemoAccount = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex p-3 bg-emerald-600 rounded-2xl text-white shadow-lg mb-3">
          <Store className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">SmartMarket POS</h2>
        <p className="mt-1 text-sm text-slate-400">
          Sistem Informasi Minimarket, Purchase Order & Kasir
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-slate-200/80 sm:px-10">
          <form onSubmit={handleLogin} className="space-y-4">
            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Email Pengguna
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@minimarket.com"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-full shadow-xs text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <span>{loading ? 'Masuk ke Sistem...' : 'Masuk (Sign In)'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Accounts Selection */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center mb-3">
              Pilih Akun Demo untuk Pengujian:
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => selectDemoAccount('admin@minimarket.com', 'admin123')}
                className="p-2.5 border border-indigo-200/70 bg-indigo-50/50 hover:bg-indigo-100/70 text-indigo-900 rounded-xl font-medium text-center transition-colors"
              >
                <div className="font-bold flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Admin
                </div>
                <div className="text-[10px] text-indigo-600 mt-0.5">Owner</div>
              </button>

              <button
                type="button"
                onClick={() => selectDemoAccount('kasir@minimarket.com', 'kasir123')}
                className="p-2.5 border border-emerald-200/70 bg-emerald-50/50 hover:bg-emerald-100/70 text-emerald-900 rounded-xl font-medium text-center transition-colors"
              >
                <div className="font-bold flex items-center justify-center gap-1">
                  <Store className="w-3.5 h-3.5 text-emerald-600" /> Kasir
                </div>
                <div className="text-[10px] text-emerald-600 mt-0.5">POS Sales</div>
              </button>

              <button
                type="button"
                onClick={() => selectDemoAccount('gudang@minimarket.com', 'gudang123')}
                className="p-2 border border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 text-amber-900 rounded-lg font-medium text-center transition-colors"
              >
                <div className="font-bold flex items-center justify-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-amber-600" /> Gudang
                </div>
                <div className="text-[10px] text-amber-600 mt-0.5">Logistik & PO</div>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-slate-500">
          UAS Pemrograman Web 2 • Bagas Afrizal (231011400204) - 07TPLE004
        </div>
      </div>
    </div>
  );
};
