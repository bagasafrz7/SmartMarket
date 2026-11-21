import React, { useState, useEffect } from 'react';
import { X, DollarSign, QrCode, CheckCircle2 } from 'lucide-react';
import { formatRupiah } from '../../utils/format';
import { Discount } from '../../types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  subtotal: number;
  discount: Discount | null;
  discountAmount: number;
  grandTotal: number;
  onConfirmPayment: (paymentMethod: 'CASH' | 'QRIS', paidAmount: number) => Promise<void>;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  subtotal,
  discount,
  discountAmount,
  grandTotal,
  onConfirmPayment,
}) => {
  const [method, setMethod] = useState<'CASH' | 'QRIS'>('CASH');
  const [paidInput, setPaidInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setPaidInput(grandTotal.toString());
    }
  }, [isOpen, grandTotal]);

  const paidAmount = Number(paidInput) || 0;
  const changeAmount = paidAmount - grandTotal;
  const isPaidValid = paidAmount >= grandTotal;

  const quickNominals = [
    { label: 'Uang Pas', value: grandTotal },
    { label: 'Rp 20.000', value: 20000 },
    { label: 'Rp 50.000', value: 50000 },
    { label: 'Rp 100.000', value: 100000 },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPaidValid || loading) return;
    try {
      setLoading(true);
      await onConfirmPayment(method, paidAmount);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in duration-150">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="font-semibold text-slate-800 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            <span>Pembayaran Transaksi</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Ringkasan Biaya */}
          <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal Belanja:</span>
              <span className="font-medium text-slate-900">{formatRupiah(subtotal)}</span>
            </div>
            {discount && (
              <div className="flex justify-between text-amber-700 font-medium">
                <span>Diskon ({discount.code}):</span>
                <span>-{formatRupiah(discountAmount)}</span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline">
              <span className="font-semibold text-slate-900">Total Harus Dibayar:</span>
              <span className="text-xl font-bold text-emerald-600">{formatRupiah(grandTotal)}</span>
            </div>
          </div>

          {/* Pilihan Metode Bayar */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod('CASH')}
                className={`py-3 px-4 rounded-lg border font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                  method === 'CASH'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-bold shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>TUNAI (CASH)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMethod('QRIS');
                  setPaidInput(grandTotal.toString());
                }}
                className={`py-3 px-4 rounded-lg border font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                  method === 'QRIS'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-bold shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>QRIS</span>
              </button>
            </div>
          </div>

          {/* Nominal Tunai */}
          {method === 'CASH' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Uang Diterima dari Pelanggan (Rp)
              </label>
              <input
                type="number"
                min={grandTotal}
                value={paidInput}
                onChange={(e) => setPaidInput(e.target.value)}
                autoFocus
                className="w-full text-xl font-bold px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
              />

              {/* Quick Nominal Buttons */}
              <div className="grid grid-cols-4 gap-1.5 mt-2">
                {quickNominals.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPaidInput(item.value.toString())}
                    className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded border border-slate-200 font-medium"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Kembalian */}
              <div className="mt-3 p-3 bg-slate-100 rounded-lg border border-slate-200 flex justify-between items-center">
                <span className="text-sm font-medium text-slate-700">Kembalian:</span>
                <span
                  className={`text-lg font-bold font-mono ${
                    changeAmount >= 0 ? 'text-slate-900' : 'text-rose-600'
                  }`}
                >
                  {changeAmount >= 0 ? formatRupiah(changeAmount) : 'Kurang ' + formatRupiah(Math.abs(changeAmount))}
                </span>
              </div>
            </div>
          )}

          {method === 'QRIS' && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center space-y-2">
              <div className="w-32 h-32 mx-auto bg-white border border-slate-300 rounded-lg p-2 flex items-center justify-center">
                <QrCode className="w-24 h-24 text-slate-800" />
              </div>
              <div className="text-xs text-slate-500">Scan QRIS menggunakan BCA, Mandiri, GoPay, OVO, Dana</div>
              <div className="text-sm font-bold text-slate-900">{formatRupiah(grandTotal)}</div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={!isPaidValid || loading}
              className={`w-full py-3.5 rounded-lg text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-sm ${
                isPaidValid && !loading
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{loading ? 'Memproses Transaksi...' : 'SELESAIKAN & CETAK STRUK [Enter]'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
