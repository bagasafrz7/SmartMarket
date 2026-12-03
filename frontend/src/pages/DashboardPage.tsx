import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  Package,
  AlertTriangle,
  FileSpreadsheet,
  ArrowUpRight,
  RefreshCw,
  Receipt,
  ShoppingCart,
} from 'lucide-react';
import api from '../api/client';
import { DashboardSummary } from '../types';
import { formatRupiah } from '../utils/format';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/dashboard');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="h-72 flex flex-col items-center justify-center text-slate-400 text-sm gap-3">
        <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
        <span className="font-medium">Memuat data analitik minimarket...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Dashboard Analitik & Laba
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Ringkasan omzet penjualan harian, estimasi margin kotor, dan ketersediaan stok
          </p>
        </div>
        <button
          onClick={fetchDashboard}
          className="self-start sm:self-auto px-4 py-2 bg-white border border-slate-200/80 hover:bg-slate-50 text-slate-700 text-xs rounded-full font-medium flex items-center gap-2 transition-all shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
          <span>Segarkan Data</span>
        </button>
      </div>

      {/* KPI Metric Cards (Sesuai gaya Optik Gama ERP DashboardMetrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Omzet Hari Ini */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 flex flex-col justify-between h-36 transition-all hover:border-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Omzet Hari Ini
            </span>
            <span className="bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          </div>
          <div className="flex items-end justify-between mt-2">
            <div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 font-mono">
                {formatRupiah(data.todayRevenue)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {data.todayTransactions} transaksi kasir tercatat
              </div>
            </div>
            <div className="text-slate-300 p-2 bg-slate-50 rounded-xl mb-1">
              <Receipt className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
        </div>

        {/* Card 2: Estimasi Laba Kotor */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 flex flex-col justify-between h-36 transition-all hover:border-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Estimasi Margin Laba
            </span>
            <span className="bg-indigo-500/10 text-indigo-600 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              Kotor
            </span>
          </div>
          <div className="flex items-end justify-between mt-2">
            <div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-emerald-600 font-mono">
                {formatRupiah(data.todayGrossProfit)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Selisih harga jual vs modal
              </div>
            </div>
            <div className="text-slate-300 p-2 bg-slate-50 rounded-xl mb-1">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
        </div>

        {/* Card 3: Total Katalog Produk */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 flex flex-col justify-between h-36 transition-all hover:border-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Katalog Produk
            </span>
            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-bold">
              Aktif
            </span>
          </div>
          <div className="flex items-end justify-between mt-2">
            <div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 font-mono">
                {data.totalProducts} <span className="text-sm font-normal text-slate-400">Item</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Produk berbarcode terdaftar
              </div>
            </div>
            <div className="text-slate-300 p-2 bg-slate-50 rounded-xl mb-1">
              <Package className="w-5 h-5 text-slate-600" />
            </div>
          </div>
        </div>

        {/* Card 4: Peringatan Stok Menipis */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 flex flex-col justify-between h-36 transition-all hover:border-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Stok Menipis / Kritis
            </span>
            <span className="bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-full text-[10px] font-bold">
              Warning
            </span>
          </div>
          <div className="flex items-end justify-between mt-2">
            <div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-amber-600 font-mono">
                {data.lowStockCount} <span className="text-sm font-normal text-slate-400">Produk</span>
              </div>
              <div className="text-[11px] text-amber-600 font-medium mt-1">
                Perlu restock via Purchase Order
              </div>
            </div>
            <div className="text-slate-300 p-2 bg-amber-50 rounded-xl mb-1">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Grafik Omzet 7 Hari Terakhir & Widget Cepat */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Tren Penjualan */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-sm text-slate-900">Tren Omzet Penjualan (7 Hari Terakhir)</h2>
              <p className="text-xs text-slate-400 mt-0.5">Grafik volume penjualan dari kasir POS</p>
            </div>
            <span className="font-semibold text-xs text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
              <ArrowUpRight className="w-3.5 h-3.5" /> Real-time
            </span>
          </div>

          <div className="h-52 flex items-end gap-3 pt-6 pb-2 border-b border-slate-100">
            {(data.weeklyTrend || []).map((item, idx) => {
              const maxRevenue = Math.max(...(data.weeklyTrend || []).map((t) => t.revenue), 100000);
              const heightPercent = Math.max(8, (item.revenue / maxRevenue) * 100);

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <div className="text-[10px] text-slate-500 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                    {formatRupiah(item.revenue)}
                  </div>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full max-w-[42px] bg-emerald-500 hover:bg-emerald-600 rounded-t-lg transition-all shadow-xs"
                  />
                  <span className="text-[11px] text-slate-500 font-mono">
                    {new Date(item.date).toLocaleDateString('id-ID', { weekday: 'short' })}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="text-xs text-slate-400 flex items-center justify-between pt-1">
            <span>Arahkan kursor ke batang grafik untuk melihat angka omzet per hari.</span>
            <span className="font-mono text-[11px] text-slate-400">Total 7 Hari</span>
          </div>
        </div>

        {/* Kolom Kanan: Status Otorisasi Purchase Order */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
              <FileSpreadsheet className="w-4 h-4" />
              <span>Otorisasi Purchase Order</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Pengajuan belanja modal barang dari staf gudang yang menunggu persetujuan Anda
            </p>

            <div className="my-6 p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 text-center">
              <div className="text-4xl font-extrabold text-slate-900 font-mono">
                {data.pendingPOCount}
              </div>
              <div className="text-xs text-slate-500 font-medium mt-1">
                Purchase Order Menunggu Approval
              </div>
            </div>
          </div>

          <a
            href="/purchase-orders"
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-xs font-semibold text-center block transition-colors shadow-xs"
          >
            Tinjau & Setujui PO Sekarang &rarr;
          </a>
        </div>
      </div>
    </div>
  );
};
