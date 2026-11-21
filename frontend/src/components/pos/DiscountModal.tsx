import React, { useState, useEffect } from 'react';
import { X, Tag, Check, AlertCircle } from 'lucide-react';
import api from '../../api/client';
import { Discount } from '../../types';
import { formatRupiah } from '../../utils/format';

interface DiscountModalProps {
  isOpen: boolean;
  onClose: () => void;
  subtotal: number;
  selectedDiscount: Discount | null;
  onSelectDiscount: (discount: Discount | null) => void;
}

export const DiscountModal: React.FC<DiscountModalProps> = ({
  isOpen,
  onClose,
  subtotal,
  selectedDiscount,
  onSelectDiscount,
}) => {
  const [activeDiscounts, setActiveDiscounts] = useState<Discount[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [couponCode, setCouponCode] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchActiveDiscounts();
      setErrorMessage(null);
    }
  }, [isOpen]);

  const fetchActiveDiscounts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/discounts/active');
      setActiveDiscounts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyVoucher = async () => {
    if (!couponCode.trim()) return;
    try {
      setErrorMessage(null);
      const res = await api.get(`/discounts/check/${couponCode.trim()}`, {
        params: { subtotal },
      });
      onSelectDiscount(res.data.discount);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Kode voucher tidak valid');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in duration-150">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <Tag className="w-5 h-5 text-amber-500" />
            <span>Pilih Diskon & Voucher Promo</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Kolom Input Voucher */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Input Kode Kupon / Voucher
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Contoh: HEMAT10"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={handleApplyVoucher}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Terapkan
              </button>
            </div>
            {errorMessage && (
              <div className="mt-2 text-xs text-rose-600 flex items-center gap-1.5 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Promo Aktif yang Tersedia
            </div>

            {loading ? (
              <div className="text-center py-6 text-sm text-slate-400">Memuat diskon...</div>
            ) : activeDiscounts.length === 0 ? (
              <div className="text-center py-6 text-sm text-slate-400">
                Tidak ada promo otomatis aktif saat ini.
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeDiscounts.map((disc) => {
                  const isEligible = subtotal >= Number(disc.minPurchase);
                  const isSelected = selectedDiscount?.id === disc.id;

                  return (
                    <div
                      key={disc.id}
                      onClick={() => {
                        if (isEligible) {
                          onSelectDiscount(isSelected ? null : disc);
                          onClose();
                        }
                      }}
                      className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500'
                          : isEligible
                          ? 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                          : 'border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-slate-900">{disc.name}</span>
                            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              {disc.code}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            {disc.type === 'PERCENTAGE'
                              ? `Diskon ${disc.value}% (Maksimal ${formatRupiah(disc.maxDiscount)})`
                              : `Potongan Langsung ${formatRupiah(disc.value)}`}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Min. Belanja: <span className="font-medium text-slate-600">{formatRupiah(disc.minPurchase)}</span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>

                      {!isEligible && (
                        <div className="mt-2 text-[11px] text-rose-500 font-medium">
                          Kurang {formatRupiah(Number(disc.minPurchase) - subtotal)} lagi untuk mengaktifkan promo ini
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          {selectedDiscount && (
            <button
              onClick={() => {
                onSelectDiscount(null);
                onClose();
              }}
              className="text-xs text-rose-600 hover:underline font-medium"
            >
              Hapus Diskon yang Dipilih
            </button>
          )}
          <button
            onClick={onClose}
            className="ml-auto px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-sm font-medium transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
