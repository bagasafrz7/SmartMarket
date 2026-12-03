import React, { useState, useEffect } from 'react';
import { Plus, Check, XCircle, FileSpreadsheet, Send, X, Trash2 } from 'lucide-react';
import api from '../api/client';
import { PurchaseOrder, Supplier, Product } from '../types';
import { formatRupiah, formatDate } from '../utils/format';
import { useAuthStore } from '../stores/authStore';
import { getUserRole } from '../utils/format';
import Swal from 'sweetalert2';

export const PurchaseOrdersPage: React.FC = () => {
  const { user } = useAuthStore();
  const isAdmin = getUserRole(user) === 'ADMIN';

  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Modal Tambah PO
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState<number>(1);
  const [expectedDate, setExpectedDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [orderItems, setOrderItems] = useState<{ productId: number; quantity: number; unitCost: number }[]>([
    { productId: 1, quantity: 24, unitCost: 2800 },
  ]);

  useEffect(() => {
    fetchOrders();
    fetchSuppliers();
    fetchProducts();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/purchase-orders');
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await api.get('/suppliers');
      setSuppliers(res.data);
      if (res.data.length > 0) setSelectedSupplierId(res.data[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
      if (res.data.length > 0) {
        setOrderItems([
          {
            productId: res.data[0].id,
            quantity: 20,
            unitCost: Number(res.data[0].purchasePrice),
          },
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddItemRow = () => {
    if (products.length === 0) return;
    setOrderItems([
      ...orderItems,
      { productId: products[0].id, quantity: 10, unitCost: Number(products[0].purchasePrice) },
    ]);
  };

  const handleRemoveItemRow = (index: number) => {
    setOrderItems(orderItems.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const updated = [...orderItems];
    if (field === 'productId') {
      const p = products.find((prod) => prod.id === Number(value));
      updated[index] = {
        ...updated[index],
        productId: Number(value),
        unitCost: p ? Number(p.purchasePrice) : updated[index].unitCost,
      };
    } else {
      updated[index] = { ...updated[index], [field]: Number(value) };
    }
    setOrderItems(updated);
  };

  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orderItems.length === 0) {
      Swal.fire('Peringatan', 'Minimal harus ada 1 item barang yang dipesan', 'warning');
      return;
    }

    try {
      const payload = {
        supplierId: Number(selectedSupplierId),
        expectedDate: expectedDate ? new Date(expectedDate).toISOString() : undefined,
        notes,
        items: orderItems.map((i) => ({
          productId: i.productId,
          quantityOrdered: i.quantity,
          unitCost: i.unitCost,
        })),
      };

      await api.post('/purchase-orders', payload);
      Swal.fire('Berhasil', 'Purchase Order berhasil dibuat (Status: DRAFT)', 'success');
      setIsModalOpen(false);
      fetchOrders();
    } catch (err: any) {
      Swal.fire('Gagal', err.response?.data?.message || 'Gagal membuat PO', 'error');
    }
  };

  const handleSubmitForApproval = async (po: PurchaseOrder) => {
    try {
      await api.patch(`/purchase-orders/${po.id}/submit`);
      Swal.fire('Diajukan', 'PO berhasil diajukan ke Admin untuk approval', 'success');
      fetchOrders();
    } catch (err: any) {
      Swal.fire('Gagal', err.response?.data?.message || 'Gagal mengajukan PO', 'error');
    }
  };

  const handleApprovePO = async (po: PurchaseOrder) => {
    try {
      await api.patch(`/purchase-orders/${po.id}/approve`);
      Swal.fire('Disetujui', `Purchase Order ${po.poNumber} berhasil disetujui!`, 'success');
      fetchOrders();
    } catch (err: any) {
      Swal.fire('Gagal', err.response?.data?.message || 'Gagal menyetujui PO', 'error');
    }
  };

  const handleRejectPO = async (po: PurchaseOrder) => {
    const { value: reason } = await Swal.fire({
      title: 'Tolak Purchase Order?',
      input: 'textarea',
      inputLabel: 'Alasan Penolakan:',
      inputPlaceholder: 'Tuliskan catatan alasan revisi / penolakan PO...',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Tolak PO',
      cancelButtonText: 'Batal',
      inputValidator: (val) => (!val ? 'Alasan penolakan wajib dicantumkan!' : null),
    });

    if (reason) {
      try {
        await api.patch(`/purchase-orders/${po.id}/reject`, { rejectionReason: reason });
        Swal.fire('Ditolak', 'PO berhasil ditolak dengan catatan', 'info');
        fetchOrders();
      } catch (err: any) {
        Swal.fire('Gagal', err.response?.data?.message || 'Gagal menolak PO', 'error');
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">DRAFT</span>;
      case 'PENDING':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 animate-pulse">PENDING APPROVAL</span>;
      case 'APPROVED':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">APPROVED</span>;
      case 'REJECTED':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">REJECTED</span>;
      case 'RECEIVED':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">RECEIVED</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>;
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Purchase Order & Pengadaan Barang</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Siklus pengadaan barang resmi dari supplier: Pengajuan Gudang &rarr; Approval Admin &rarr; Penerimaan Barang
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Buat PO Baru</span>
        </button>
      </div>

      {/* Tabel Purchase Order */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-semibold text-[11px] tracking-wider">
              <tr>
                <th className="px-4 py-3">No. PO</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Tanggal Order</th>
                <th className="px-4 py-3">Dibuat Oleh</th>
                <th className="px-4 py-3 text-right">Total Anggaran</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-center">Aksi / Otorisasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Memuat daftar Purchase Order...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Belum ada Purchase Order yang tercatat.
                  </td>
                </tr>
              ) : (
                orders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{po.poNumber}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{po.supplier?.name}</td>
                    <td className="px-4 py-3">{formatDate(po.orderDate)}</td>
                    <td className="px-4 py-3">{po.creator?.name}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                      {formatRupiah(po.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-center">{getStatusBadge(po.status)}</td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {/* Jika Draft -> Gudang bisa submit approval */}
                        {po.status === 'DRAFT' && (
                          <button
                            onClick={() => handleSubmitForApproval(po)}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded text-[11px] font-semibold flex items-center gap-1 transition-colors"
                          >
                            <Send className="w-3 h-3" />
                            <span>Ajukan Approval</span>
                          </button>
                        )}

                        {/* Jika Pending Approval -> Admin bisa approve/reject */}
                        {po.status === 'PENDING' && isAdmin && (
                          <>
                            <button
                              onClick={() => handleApprovePO(po)}
                              title="Setujui PO"
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold flex items-center gap-1 transition-colors"
                            >
                              <Check className="w-3 h-3" />
                              <span>Setujui</span>
                            </button>
                            <button
                              onClick={() => handleRejectPO(po)}
                              title="Tolak PO"
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[11px] font-semibold flex items-center gap-1 transition-colors"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Tolak</span>
                            </button>
                          </>
                        )}

                        {po.status === 'APPROVED' && (
                          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Siap Diterima
                          </span>
                        )}

                        {po.status === 'REJECTED' && (
                          <span
                            title={po.rejectionReason}
                            className="text-[11px] text-rose-600 font-medium cursor-help underline decoration-dotted"
                          >
                            Catatan: {po.rejectionReason?.slice(0, 15)}...
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah PO Baru */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-2xl overflow-hidden animate-in fade-in duration-150">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Buat Pengajuan Purchase Order (PO)</span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePO} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pilih Supplier Rekanan <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={selectedSupplierId}
                    onChange={(e) => setSelectedSupplierId(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estimasi Tanggal Kirim
                  </label>
                  <input
                    type="date"
                    value={expectedDate}
                    onChange={(e) => setExpectedDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan / Keterangan Pengadaan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pengadaan stok untuk persiapan weekend / promosi"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Dynamic PO Item Rows */}
              <div className="border-t border-slate-200 pt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Daftar Barang yang Dipesan
                  </span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Baris</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {orderItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2"
                    >
                      <div className="flex-1">
                        <select
                          value={item.productId}
                          onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white text-slate-900"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (Stok: {p.stock} {p.unit})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="w-24">
                        <input
                          type="number"
                          min={1}
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs text-center font-mono"
                        />
                      </div>

                      <div className="w-32">
                        <input
                          type="number"
                          min={0}
                          placeholder="Harga Beli"
                          value={item.unitCost}
                          onChange={(e) => handleItemChange(idx, 'unitCost', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs text-right font-mono"
                        />
                      </div>

                      <div className="w-32 text-right font-mono font-bold text-xs text-slate-900">
                        {formatRupiah(item.quantity * item.unitCost)}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveItemRow(idx)}
                        disabled={orderItems.length <= 1}
                        className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-3 p-3 bg-slate-100 rounded-lg flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700">Estimasi Total Pengeluaran PO:</span>
                  <span className="text-base font-bold text-emerald-600 font-mono">
                    {formatRupiah(
                      orderItems.reduce((sum, i) => sum + i.quantity * i.unitCost, 0),
                    )}
                  </span>
                </div>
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
                  Simpan Draft PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
