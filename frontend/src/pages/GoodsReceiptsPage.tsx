import React, { useState, useEffect } from 'react';
import { PackageCheck, Plus, X } from 'lucide-react';
import api from '../api/client';
import { GoodsReceipt, PurchaseOrder } from '../types';
import { formatDate } from '../utils/format';
import Swal from 'sweetalert2';

export const GoodsReceiptsPage: React.FC = () => {
  const [receipts, setReceipts] = useState<GoodsReceipt[]>([]);
  const [approvedPOs, setApprovedPOs] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Modal Penerimaan Barang
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedPOId, setSelectedPOId] = useState<number | null>(null);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [deliveryOrderNo, setDeliveryOrderNo] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [receiptItems, setReceiptItems] = useState<{ productId: number; name: string; quantityReceived: number }[]>([]);

  useEffect(() => {
    fetchReceipts();
    fetchApprovedPOs();
  }, []);

  const fetchReceipts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/goods-receipts');
      setReceipts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovedPOs = async () => {
    try {
      // Ambil PO yang berstatus APPROVED (siap diterima)
      const res = await api.get('/purchase-orders', { params: { status: 'APPROVED' } });
      setApprovedPOs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectPO = async (poId: number) => {
    setSelectedPOId(poId);
    try {
      const res = await api.get(`/purchase-orders/${poId}`);
      setSelectedPO(res.data);
      setReceiptItems(
        res.data.items.map((i: any) => ({
          productId: i.productId,
          name: i.product?.name || `Produk #${i.productId}`,
          quantityReceived: i.quantityOrdered,
        })),
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPOId || receiptItems.length === 0) return;

    try {
      const payload = {
        purchaseOrderId: selectedPOId,
        deliveryOrderNo,
        notes,
        items: receiptItems.map((i) => ({
          productId: i.productId,
          quantityReceived: Number(i.quantityReceived),
        })),
      };

      await api.post('/goods-receipts', payload);
      Swal.fire({
        icon: 'success',
        title: 'Penerimaan Berhasil!',
        text: 'Stok barang di gudang otomatis bertambah.',
      });
      setIsModalOpen(false);
      fetchReceipts();
      fetchApprovedPOs();
    } catch (err: any) {
      Swal.fire('Gagal', err.response?.data?.message || 'Gagal mencatat penerimaan barang', 'error');
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Penerimaan Barang Masuk (Goods Receipt)</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Verifikasi fisik barang tiba dari supplier berdasarkan nomor PO yang disetujui (Stok bertambah otomatis)
          </p>
        </div>

        <button
          onClick={() => {
            if (approvedPOs.length === 0) {
              Swal.fire('Info', 'Tidak ada PO berstatus APPROVED yang siap diterima.', 'info');
              return;
            }
            handleSelectPO(approvedPOs[0].id);
            setIsModalOpen(true);
          }}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Catat Barang Tiba ({approvedPOs.length} PO Siap)</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-semibold text-[11px] tracking-wider">
              <tr>
                <th className="px-4 py-3">No. Bukti Terima</th>
                <th className="px-4 py-3">Referensi PO</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">No. Surat Jalan</th>
                <th className="px-4 py-3">Tanggal Tiba</th>
                <th className="px-4 py-3">Penerima Gudang</th>
                <th className="px-4 py-3 text-center">Jumlah Item</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Memuat data penerimaan barang...
                  </td>
                </tr>
              ) : receipts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Belum ada riwayat penerimaan barang masuk.
                  </td>
                </tr>
              ) : (
                receipts.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{r.receiptNumber}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-emerald-700">
                      {r.purchaseOrder?.poNumber}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {r.purchaseOrder?.supplier?.name}
                    </td>
                    <td className="px-4 py-3 font-mono">{r.deliveryOrderNo || '-'}</td>
                    <td className="px-4 py-3">{formatDate(r.receivedDate)}</td>
                    <td className="px-4 py-3">{r.receiver?.name}</td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-slate-900">
                      {r.items?.reduce((s, i) => s + i.quantityReceived, 0)} Pcs
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Penerimaan Barang Masuk */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-xl overflow-hidden animate-in fade-in duration-150">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-emerald-600" />
                <span>Penerimaan Barang Fisik (Goods Receipt)</span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReceipt} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pilih Nomor PO (Status APPROVED)
                  </label>
                  <select
                    value={selectedPOId || ''}
                    onChange={(e) => handleSelectPO(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {approvedPOs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.poNumber} - {p.supplier?.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor Surat Jalan Supplier
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: SJ-2026-001"
                    value={deliveryOrderNo}
                    onChange={(e) => setDeliveryOrderNo(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Rincian Barang Fisik yang Diterima */}
              <div className="border-t border-slate-200 pt-3">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Verifikasi Jumlah Barang Fisik Tiba
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {receiptItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="font-medium text-slate-900">{item.name}</div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-[11px]">Jumlah Tiba:</span>
                        <input
                          type="number"
                          min={1}
                          value={item.quantityReceived}
                          onChange={(e) => {
                            const updated = [...receiptItems];
                            updated[idx].quantityReceived = Number(e.target.value);
                            setReceiptItems(updated);
                          }}
                          className="w-20 px-2 py-1 border border-slate-300 rounded text-center font-mono font-bold bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Kondisi Barang
                </label>
                <input
                  type="text"
                  placeholder="Kemasan kardus rapi dan segel utuh..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-xs font-medium transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-semibold shadow-xs transition-colors"
                >
                  Konfirmasi Terima & Tambah Stok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
