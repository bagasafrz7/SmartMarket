import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Lock, Mail, Eye, EyeOff, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { useAuthStore } from '../stores/authStore';
import { getUserRole } from '../utils/format';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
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

      const role = getUserRole(res.data.user);
      if (role === 'KASIR') {
        navigate('/pos', { replace: true });
      } else if (role === 'GUDANG') {
        navigate('/purchase-orders', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Email atau password tidak sesuai.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-50 text-slate-900 overflow-hidden">
      {/* Left Panel: Brand & Context (Desktop) */}
      <div className="hidden md:flex md:w-1/2 bg-slate-950 relative overflow-hidden flex-col justify-between p-12 text-white">
        {/* Subtle decorative grid & ambient glow */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(16,185,129,0.16),transparent_60%)] pointer-events-none" />

        {/* Brand Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-2.5 bg-emerald-600 rounded-xl text-white shadow-sm">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-white block leading-none">
              SmartMarket
            </span>
            <span className="text-[11px] font-medium text-emerald-400 tracking-wider uppercase mt-1 block">
              POS & Procurement
            </span>
          </div>
        </div>

        {/* Center Hero Copy */}
        <div className="space-y-6 relative z-10 my-auto max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-200 border border-white/10">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Sistem Informasi Minimarket Terintegrasi</span>
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-white">
              Kelola Operasional Retail & Kasir dengan Presisi.
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Mulai dari transaksi kasir Point of Sale, manajemen barcode & promo diskon, pengadaan Purchase Order, hingga kontrol stok gudang secara real-time.
            </p>
          </div>

          <div className="pt-2 grid grid-cols-2 gap-3">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                Kasir POS
              </div>
              <div className="text-sm font-semibold text-white mt-1">
                Scan Barcode & Struk
              </div>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                Pengadaan
              </div>
              <div className="text-sm font-semibold text-white mt-1">
                PO Approval & Gudang
              </div>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="flex items-center justify-between text-xs text-slate-500 border-t border-white/10 pt-6 relative z-10">
          <span>© {new Date().getFullYear()} SmartMarket POS</span>
          <span className="font-mono">v1.0.0</span>
        </div>
      </div>

      {/* Right Panel: Clean Login Form */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-6 sm:p-12 bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xs border border-slate-200/80 p-8 sm:p-10">
          {/* Mobile Brand Header */}
          <div className="md:hidden flex items-center gap-2.5 mb-6">
            <div className="p-2 bg-emerald-600 rounded-xl text-white">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base text-slate-900 block leading-none">
                SmartMarket
              </span>
              <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider">
                POS & Procurement
              </span>
            </div>
          </div>

          <div className="mb-7">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Selamat Datang
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Silakan masuk menggunakan akun staf Anda.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200/80 rounded-xl text-rose-700 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@minimarket.com"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-10 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 mt-2 px-4 rounded-full shadow-xs text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <span>{loading ? 'Memproses...' : 'Masuk ke Sistem'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          SmartMarket POS • Teknik Informatika UNPAM
        </p>
      </div>
    </div>
  );
};
