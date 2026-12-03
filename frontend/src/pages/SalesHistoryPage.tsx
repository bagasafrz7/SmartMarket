import React, { useState, useEffect } from 'react';
import { History, Printer, Eye, Calendar } from 'lucide-react';
import api from '../api/client';
import { Sale } from '../types';
import { formatRupiah, formatDateTime } from '../utils/format';
import { ReceiptModal } from '../components/pos/ReceiptModal';

export const SalesHistoryPage: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Receipt Modal
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  useEffect(() => {
    fetchSales();
  }, [startDate, endDate]);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate + 'T23:59:59.000Z';
      const res = await api.get('/sales', { params });
      setSales(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewReceipt = async (saleId: number) => {
    try {
      const res = await api.get(`/sales/${saleId}/receipt`);
      setSelectedReceipt(res.data);
      setIsReceiptOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const totalOmzet = sales.reduce((sum, s) => sum + Number(s.grandTotal), 0);
  const totalDiskon = sales.reduce((sum, s) => sum + Number(s.discountAmount), 0);

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Riwayat Transaksi Penjualan</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar seluruh nota transaksi kasir, rincian item belanja, pemotongan diskon promo, dan cetak ulang struk
          </p>
        </div>

        {/* Filter Tanggal */}
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-slate-200/80 text-xs shadow-xs">
          <Calendar className="w-4 h-4 text-slate-400" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border-none text-xs text-slate-700 bg-transparent focus:outline-none"
          />
          <span className="text-slate-400">s/d</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border-none text-xs text-slate-700 bg-transparent focus:outline-none"
          />
        </div>
      </div>

      {/* Ringkasan Filter Omzet */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Transaksi</div>
          <div className="text-2xl font-bold text-slate-950 font-mono mt-1">{sales.length} <span className="text-xs font-normal text-slate-400">Nota</span></div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Omzet Penjualan</div>
          <div className="text-2xl font-bold text-emerald-600 font-mono mt-1">
            {formatRupiah(totalOmzet)}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Diskon Diberikan</div>
          <div className="text-2xl font-bold text-amber-600 font-mono mt-1">
            {formatRupiah(totalDiskon)}
          </div>
        </div>
      </div>

      {/* Tabel Riwayat Transaksi */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-semibold text-[11px] tracking-wider">
              <tr>
                <th className="px-4 py-3">No. Nota Transaksi</th>
                <th className="px-4 py-3">Waktu Transaksi</th>
                <th className="px-4 py-3">Kasir</th>
                <th className="px-4 py-3 text-right">Subtotal</th>
                <th className="px-4 py-3 text-right">Diskon Promo</th>
                <th className="px-4 py-3 text-right">Grand Total</th>
                <th className="px-4 py-3 text-center">Metode</th>
                <th className="px-4 py-3 text-center">Struk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Memuat riwayat transaksi...
                  </td>
                </tr>
              ) : sales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Belum ada riwayat transaksi yang tercatat.
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{sale.receiptNumber}</td>
                    <td className="px-4 py-3">{formatDateTime(sale.saleDate)}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{sale.cashier?.name}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatRupiah(sale.subtotal)}</td>
                    <td className="px-4 py-3 text-right font-mono text-amber-700 font-medium">
                      {Number(sale.discountAmount) > 0 ? `-${formatRupiah(sale.discountAmount)}` : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-600">
                      {formatRupiah(sale.grandTotal)}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleViewReceipt(sale.id)}
                        className="p-1 text-slate-500 hover:text-emerald-600 rounded hover:bg-slate-100 transition-colors"
                        title="Cetak Ulang Struk"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        receiptData={selectedReceipt}
      />
    </div>
  );
};
