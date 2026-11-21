import React from 'react';
import { X, Printer } from 'lucide-react';
import { formatRupiah, formatDateTime } from '../../utils/format';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receiptData: any;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  receiptData,
}) => {
  if (!isOpen || !receiptData) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm overflow-hidden animate-in fade-in duration-150">
        <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="font-semibold text-xs text-slate-700 uppercase tracking-wider">
            Struk Belanja Kasir
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Format Kertas Thermal Struk */}
        <div id="thermal-receipt" className="p-6 font-mono text-xs text-slate-900 bg-white space-y-3">
          <div className="text-center space-y-1">
            <div className="font-bold text-sm tracking-wider">SMARTMARKET</div>
            <div className="text-[11px] text-slate-600 leading-tight">
              Jl. Surya Kencana No. 1, Pamulang
            </div>
            <div className="text-[11px] text-slate-600">Telp: 0812-3456-7890</div>
          </div>

          <div className="border-t border-dashed border-slate-400 my-2"></div>

          <div className="space-y-0.5 text-[11px]">
            <div className="flex justify-between">
              <span>No. Nota:</span>
              <span className="font-bold">{receiptData.receiptNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>Tanggal:</span>
              <span>{formatDateTime(receiptData.saleDate)}</span>
            </div>
            <div className="flex justify-between">
              <span>Kasir:</span>
              <span>{receiptData.cashierName || receiptData.cashier?.name}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-400 my-2"></div>

          {/* Item Belanja */}
          <div className="space-y-2 text-[11px]">
            {receiptData.items?.map((item: any, idx: number) => (
              <div key={idx}>
                <div className="font-medium">{item.name || item.product?.name}</div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    {item.quantity} x {formatRupiah(item.unitPrice)}
                  </span>
                  <span>{formatRupiah(item.subtotal)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-400 my-2"></div>

          {/* Kalkulasi & Diskon */}
          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatRupiah(receiptData.subtotal)}</span>
            </div>

            {Number(receiptData.discountAmount) > 0 && (
              <div className="flex justify-between font-bold text-slate-900">
                <span>Diskon ({receiptData.discountName || receiptData.discount?.name || 'Promo'}):</span>
                <span>-{formatRupiah(receiptData.discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between font-bold text-sm pt-1 border-t border-slate-300">
              <span>GRAND TOTAL:</span>
              <span>{formatRupiah(receiptData.grandTotal)}</span>
            </div>

            <div className="flex justify-between pt-1">
              <span>Bayar ({receiptData.paymentMethod}):</span>
              <span>{formatRupiah(receiptData.paidAmount)}</span>
            </div>

            <div className="flex justify-between">
              <span>Kembalian:</span>
              <span>{formatRupiah(receiptData.changeAmount)}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-400 my-3"></div>

          <div className="text-center text-[10px] text-slate-500 space-y-0.5">
            <div>Terima Kasih Atas Kunjungan Anda</div>
            <div>Barang yang dibeli tidak dapat ditukar</div>
          </div>
        </div>

        <div className="p-3 border-t border-slate-200 bg-slate-50 flex gap-2">
          <button
            onClick={handlePrint}
            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-medium transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
