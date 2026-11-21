import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  Package,
  AlertTriangle,
  FileSpreadsheet,
  ArrowUpRight,
  RefreshCw,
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
      <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" />
        Memuat data analitik minimarket...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Dashboard Analitik & Laba</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Ringkasan omzet penjualan harian, estimasi keuntungan kotor, dan status stok
          </p>
        </div>
        <button
          onClick={fetchDashboard}
          className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs rounded-lg font-medium flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Segarkan Data</span>
        </button>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Omzet Hari Ini */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Omzet Hari Ini
            </div>
            <div className="text-xl font-bold text-slate-900 mt-1 font-mono">
              {formatRupiah(data.todayRevenue)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {data.todayTransactions} transaksi kasir tercatat
            </div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Estimasi Laba Kotor */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Estimasi Laba Kotor
            </div>
            <div className="text-xl font-bold text-emerald-600 mt-1 font-mono">
              {formatRupiah(data.todayGrossProfit)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Selisih harga jual vs modal
            </div>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Total Katalog Produk */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Katalog Produk
            </div>
            <div className="text-xl font-bold text-slate-900 mt-1 font-mono">
              {data.totalProducts} Item
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Produk aktif terdaftar</div>
          </div>
          <div className="p-3 bg-slate-100 text-slate-700 rounded-xl border border-slate-200">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Peringatan Stok Menipis */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Stok Menipis / Habis
            </div>
            <div className="text-xl font-bold text-amber-600 mt-1 font-mono">
              {data.lowStockCount} Produk
            </div>
            <div className="text-[11px] text-amber-600 font-medium mt-1">
              Perlu pengajuan Purchase Order
            </div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grafik Omzet 7 Hari Terakhir & Widget Cepat */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Tren Penjualan */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-slate-900">Tren Omzet Penjualan (7 Hari Terakhir)</h2>
            <span className="text-xs text-slate-400">Pembaruan otomatis</span>
          </div>

          <div className="h-48 flex items-end gap-3 pt-6 pb-2 border-b border-slate-200">
            {data.weeklyTrend.map((item, idx) => {
              const maxRevenue = Math.max(...data.weeklyTrend.map((t) => t.revenue), 100000);
              const heightPercent = Math.max(8, (item.revenue / maxRevenue) * 100);

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <div className="text-[10px] text-slate-500 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                    {formatRupiah(item.revenue)}
                  </div>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full max-w-[42px] bg-emerald-500 hover:bg-emerald-600 rounded-t-md transition-all shadow-sm"
                  ></div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {new Date(item.date).toLocaleDateString('id-ID', { weekday: 'short' })}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="text-xs text-slate-500 flex items-center justify-between pt-1">
            <span>Arahkan kursor ke batang grafik untuk melihat angka omzet per hari.</span>
            <span className="font-bold text-emerald-600 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> Data Real-time
            </span>
          </div>
        </div>

        {/* Kolom Kanan: Status Otorisasi Purchase Order */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
              <FileSpreadsheet className="w-4 h-4" />
              <span>Otorisasi Purchase Order</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Pengajuan belanja modal barang dari staf gudang yang menunggu persetujuan Anda
            </p>

            <div className="my-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-3xl font-extrabold text-slate-900 font-mono">
                {data.pendingPOCount}
              </div>
              <div className="text-xs text-slate-500 font-medium mt-1">
                Purchase Order Menunggu Approval
              </div>
            </div>
          </div>

          <a
            href="/purchase-orders"
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold text-center block transition-colors"
          >
            Tinjau & Setujui PO Sekarang &rarr;
          </a>
        </div>
      </div>
    </div>
  );
};
