import React, { useState, useEffect } from 'react';
import { Plus, Tag, Trash2, Calendar, Check, X } from 'lucide-react';
import api from '../api/client';
import { Discount } from '../types';
import { formatRupiah, formatDate } from '../utils/format';
import { useAuthStore } from '../stores/authStore';
import { getUserRole } from '../utils/format';
import Swal from 'sweetalert2';

export const DiscountsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isAdmin = getUserRole(user) === 'ADMIN';

  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'PERCENTAGE',
    value: '',
    minPurchase: '50000',
    maxDiscount: '20000',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    usageLimit: '100',
  });

  useEffect(() => {
    fetchDiscounts();
  }, []);

  const fetchDiscounts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/discounts');
      setDiscounts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        code: formData.code.toUpperCase(),
        name: formData.name,
        type: formData.type,
        value: Number(formData.value),
        minPurchase: Number(formData.minPurchase),
        maxDiscount: formData.type === 'PERCENTAGE' && formData.maxDiscount ? Number(formData.maxDiscount) : undefined,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate + 'T23:59:59.000Z').toISOString(),
        usageLimit: formData.usageLimit ? Number(formData.usageLimit) : undefined,
      };

      await api.post('/discounts', payload);
      Swal.fire('Berhasil', 'Master diskon & promo baru berhasil dibuat', 'success');
      setIsModalOpen(false);
      fetchDiscounts();
    } catch (err: any) {
      Swal.fire('Gagal', err.response?.data?.message || 'Gagal membuat promo', 'error');
    }
  };

  const handleDelete = async (disc: Discount) => {
    const confirm = await Swal.fire({
      title: 'Hapus Diskon?',
      text: `Apakah Anda yakin ingin menghapus promo "${disc.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    });

    if (confirm.isConfirmed) {
      try {
        await api.delete(`/discounts/${disc.id}`);
        Swal.fire('Terhapus', 'Diskon berhasil dihapus', 'success');
        fetchDiscounts();
      } catch (err: any) {
        Swal.fire('Gagal', err.response?.data?.message || 'Gagal menghapus diskon', 'error');
      }
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Master Diskon & Promo Kasir</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola promosi persentase/nominal belanja, kupon voucher, syarat minimal belanja, dan masa berlaku
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Promo Baru</span>
          </button>
        )}
      </div>

      {/* Grid Kartu Diskon */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-xs">Memuat daftar master diskon...</div>
      ) : discounts.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200/80 text-slate-400 text-xs shadow-xs">
          Belum ada master diskon yang terdaftar.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {discounts.map((disc) => {
            const isExpired = new Date(disc.endDate) < new Date();

            return (
              <div
                key={disc.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between transition-all ${
                  isExpired ? 'border-slate-200 bg-slate-50/50 opacity-70' : 'border-slate-200/80 hover:border-amber-400'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-50 text-amber-900 border border-amber-200/80 inline-block">
                        {disc.code}
                      </span>
                      <h2 className="text-sm font-bold text-slate-900 mt-2">{disc.name}</h2>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isExpired
                          ? 'bg-slate-200 text-slate-600'
                          : disc.isActive
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60'
                          : 'bg-rose-50 text-rose-800 border border-rose-200/60'
                      }`}
                    >
                      {isExpired ? 'Kedaluwarsa' : disc.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span>Tipe Potongan:</span>
                      <span className="font-bold text-slate-900">
                        {disc.type === 'PERCENTAGE'
                          ? `Diskon ${disc.value}% (Maks: ${formatRupiah(disc.maxDiscount)})`
                          : `Potongan ${formatRupiah(disc.value)}`}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span>Syarat Min. Belanja:</span>
                      <span className="font-medium text-slate-900">{formatRupiah(disc.minPurchase)}</span>
                    </div>

                    <div className="flex justify-between">
                      <span>Penggunaan:</span>
                      <span className="font-medium text-slate-900 font-mono">
                        {disc.usedCount} {disc.usageLimit ? `/ ${disc.usageLimit}` : 'kali'}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {formatDate(disc.startDate)} s/d {formatDate(disc.endDate)}
                      </span>
                    </div>
                  </div>
                </div>

                {isAdmin && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={() => handleDelete(disc)}
                      className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Promo</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah Diskon */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-lg overflow-hidden animate-in fade-in duration-150">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Tag className="w-4 h-4 text-amber-500" />
                <span>Buat Master Diskon / Promo Baru</span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode Promo / Kupon <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="HEMAT10"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tipe Diskon <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="PERCENTAGE">Persentase (%)</option>
                    <option value="FIXED">Nominal Tetap (Rp)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Promo Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Diskon Gajian 10%"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nilai Diskon <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder={formData.type === 'PERCENTAGE' ? '10 (untuk 10%)' : '5000 (untuk Rp 5.000)'}
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Min. Belanja (Rp) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    placeholder="50000"
                    value={formData.minPurchase}
                    onChange={(e) => setFormData({ ...formData, minPurchase: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {formData.type === 'PERCENTAGE' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Maksimal Potongan Diskon (Rp)
                  </label>
                  <input
                    type="number"
                    placeholder="20000"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Mulai Berlaku
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Berakhir
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Batas Kuota Pemakaian (Kupon)
                </label>
                <input
                  type="number"
                  placeholder="100"
                  value={formData.usageLimit}
                  onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                  Simpan Master Promo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
