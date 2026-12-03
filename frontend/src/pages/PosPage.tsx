import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  Tag,
  CreditCard,
  ShoppingBag,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import api from '../api/client';
import { Product } from '../types';
import { usePosCartStore } from '../stores/posCartStore';
import { formatRupiah } from '../utils/format';
import { DiscountModal } from '../components/pos/DiscountModal';
import { PaymentModal } from '../components/pos/PaymentModal';
import { ReceiptModal } from '../components/pos/ReceiptModal';
import Swal from 'sweetalert2';

export const PosPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [search, setSearch] = useState<string>('');
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Modals state
  const [isDiscountOpen, setIsDiscountOpen] = useState<boolean>(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState<boolean>(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);
  const [lastReceiptData, setLastReceiptData] = useState<any>(null);

  const barcodeInputRef = useRef<HTMLInputElement>(null);

  const {
    items,
    selectedDiscount,
    addItem,
    updateQuantity,
    removeItem,
    applyDiscount,
    clearCart,
    getSubtotal,
    getDiscountAmount,
    getGrandTotal,
  } = usePosCartStore();

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const grandTotal = getGrandTotal();

  // Load products and categories on mount
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [selectedCategory]);

  // Keyboard Shortcuts (F2: Cari Barcode, F4: Diskon, F8: Bayar)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        barcodeInputRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        setIsDiscountOpen(true);
      } else if (e.key === 'F8') {
        e.preventDefault();
        if (items.length > 0) setIsPaymentOpen(true);
      } else if (e.key === 'Escape') {
        setIsDiscountOpen(false);
        setIsPaymentOpen(false);
        setIsReceiptOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items.length]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (selectedCategory) params.categoryId = selectedCategory;
      const res = await api.get('/products', { params });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Scan or Enter Barcode
  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;

    try {
      const res = await api.get(`/products/barcode/${code}`);
      const product: Product = res.data;

      if (product.stock <= 0) {
        Swal.fire({
          icon: 'warning',
          title: 'Stok Habis!',
          text: `Produk ${product.name} saat ini stoknya kosong.`,
          confirmButtonColor: '#16a34a',
        });
        return;
      }

      addItem(product);
      setBarcodeInput('');
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Produk Tidak Ditemukan',
        text: `Barcode ${code} tidak terdaftar di sistem.`,
        confirmButtonColor: '#16a34a',
      });
    }
  };

  // Confirm Sale & Submit Checkout
  const handleConfirmPayment = async (paymentMethod: 'CASH' | 'QRIS', paidAmount: number) => {
    try {
      const payload = {
        discountId: selectedDiscount ? selectedDiscount.id : undefined,
        paymentMethod,
        paidAmount,
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
          unitPrice: Number(i.product.sellingPrice),
        })),
      };

      const res = await api.post('/sales', payload);
      const saleData = res.data;

      // Ambil data struk terformat
      const receiptRes = await api.get(`/sales/${saleData.id}/receipt`);
      setLastReceiptData(receiptRes.data);

      clearCart();
      fetchProducts(); // Refresh stok
      setIsReceiptOpen(true);

      Swal.fire({
        icon: 'success',
        title: 'Transaksi Berhasil!',
        text: `Nomor Nota: ${saleData.receiptNumber}`,
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Memproses Transaksi',
        text: err.response?.data?.message || 'Terjadi kesalahan sistem',
        confirmButtonColor: '#16a34a',
      });
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search),
  );

  return (
    <div className="h-[calc(100vh-6.5rem)] flex flex-col lg:flex-row gap-5 max-w-7xl mx-auto">
      {/* Kolom Kiri: Katalog Produk & Barcode Search */}
      <div className="flex-1 flex flex-col min-w-0 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        {/* Top Control Bar */}
        <div className="p-4 border-b border-slate-100 space-y-3 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Input Barcode Scanner */}
            <form onSubmit={handleBarcodeSubmit} className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Barcode className="w-5 h-5 text-emerald-600" />
              </div>
              <input
                ref={barcodeInputRef}
                type="text"
                placeholder="Scan / Ketik Barcode [F2] lalu Enter..."
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                className="w-full pl-11 pr-3 py-2 bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-full text-xs sm:text-sm text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition"
              />
            </form>

            {/* Input Filter Pencarian Nama */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Cari nama produk..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-full text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Kategori Quick Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors whitespace-nowrap ${
                selectedCategory === null
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Semua Kategori
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Produk */}
        <div className="flex-1 p-4 overflow-y-auto">
          {loading ? (
            <div className="h-full flex items-center justify-center text-slate-400 text-sm">
              Memuat katalog produk...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm">
              <ShoppingBag className="w-10 h-10 stroke-1 text-slate-300 mb-2" />
              <span>Tidak ada produk yang cocok</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map((product) => {
                const isOutOfStock = product.stock <= 0;
                const isLowStock = product.stock <= product.minStock && !isOutOfStock;

                return (
                  <div
                    key={product.id}
                    onClick={() => {
                      if (!isOutOfStock) addItem(product);
                    }}
                    className={`group bg-white p-3 rounded-lg border transition-all flex flex-col justify-between ${
                      isOutOfStock
                        ? 'border-slate-200 opacity-50 cursor-not-allowed bg-slate-50'
                        : 'border-slate-200 hover:border-emerald-500 hover:shadow-md cursor-pointer'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1 mb-1">
                        <span className="text-[10px] font-mono text-slate-400 uppercase">
                          {product.unit}
                        </span>
                        {isOutOfStock ? (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                            Habis
                          </span>
                        ) : isLowStock ? (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 flex items-center gap-0.5">
                            <AlertTriangle className="w-2.5 h-2.5" /> Sisa {product.stock}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500 font-medium">
                            Stok: {product.stock}
                          </span>
                        )}
                      </div>

                      <div className="text-xs font-semibold text-slate-900 group-hover:text-emerald-700 line-clamp-2 leading-snug">
                        {product.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {product.barcode}
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-sm font-bold text-slate-900">
                        {formatRupiah(product.sellingPrice)}
                      </div>
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        className="p-1 rounded bg-slate-100 group-hover:bg-emerald-600 group-hover:text-white text-slate-600 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Kolom Kanan: Keranjang Belanja Aktif (Cart Panel) */}
      <div className="w-full lg:w-96 bg-white rounded-2xl border border-slate-200/80 flex flex-col overflow-hidden shadow-xs">
        {/* Header Keranjang */}
        <div className="p-4 border-b border-slate-100 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <ShoppingBag className="w-4 h-4 text-emerald-600" />
            <span>Keranjang Belanja ({items.reduce((s, i) => s + i.quantity, 0)})</span>
          </div>
          {items.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Kosongkan</span>
            </button>
          )}
        </div>

        {/* Daftar Item Keranjang */}
        <div className="flex-1 p-3 overflow-y-auto space-y-2">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs space-y-2">
              <ShoppingBag className="w-8 h-8 stroke-1 text-slate-300" />
              <span>Keranjang masih kosong</span>
              <span className="text-[11px] text-slate-400 text-center">
                Scan barcode atau klik produk di katalog
              </span>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.product.id}
                className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {item.product.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {formatRupiah(item.product.sellingPrice)}
                    </div>
                  </div>
                  <div className="text-xs font-bold text-slate-900 font-mono">
                    {formatRupiah(item.subtotal)}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/60">
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded-full transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-6 h-6 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold font-mono w-6 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => {
                        if (item.quantity < item.product.stock) {
                          updateQuantity(item.product.id, item.quantity + 1);
                        } else {
                          Swal.fire({
                            icon: 'info',
                            title: 'Batas Stok Tercapai',
                            text: `Maksimal stok tersedia adalah ${item.product.stock}`,
                            timer: 1500,
                            showConfirmButton: false,
                          });
                        }
                      }}
                      className="w-6 h-6 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Rincian Tagihan & Aksi */}
        <div className="p-4 border-t border-slate-100 bg-white space-y-3">
          {/* Tombol Pilih Diskon / Promo [F4] */}
          <button
            type="button"
            onClick={() => setIsDiscountOpen(true)}
            className={`w-full py-2 px-3.5 rounded-full border text-xs font-semibold flex items-center justify-between transition-all ${
              selectedDiscount
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {selectedDiscount
                  ? `Promo: ${selectedDiscount.code} (-${formatRupiah(discountAmount)})`
                  : 'Pilih Diskon / Promo [F4]'}
              </span>
            </div>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          </button>

          {/* Rincian Angka */}
          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold text-slate-900">{formatRupiah(subtotal)}</span>
            </div>
            {selectedDiscount && (
              <div className="flex justify-between text-amber-700 font-medium">
                <span>Diskon ({selectedDiscount.code}):</span>
                <span>-{formatRupiah(discountAmount)}</span>
              </div>
            )}
            <div className="border-t border-slate-100 pt-2 flex justify-between items-baseline">
              <span className="font-bold text-slate-900 text-sm">TOTAL AKHIR:</span>
              <span className="text-2xl font-bold text-emerald-600 font-mono">
                {formatRupiah(grandTotal)}
              </span>
            </div>
          </div>

          {/* Tombol Bayar [F8] */}
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => setIsPaymentOpen(true)}
            className={`w-full py-3 rounded-full font-bold text-sm text-white flex items-center justify-center gap-2 shadow-xs transition-all ${
              items.length > 0
                ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99]'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>BAYAR SEKARANG [F8]</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <DiscountModal
        isOpen={isDiscountOpen}
        onClose={() => setIsDiscountOpen(false)}
        subtotal={subtotal}
        selectedDiscount={selectedDiscount}
        onSelectDiscount={applyDiscount}
      />

      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        subtotal={subtotal}
        discount={selectedDiscount}
        discountAmount={discountAmount}
        grandTotal={grandTotal}
        onConfirmPayment={handleConfirmPayment}
      />

      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        receiptData={lastReceiptData}
      />
    </div>
  );
};
