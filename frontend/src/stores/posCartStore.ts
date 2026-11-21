import { create } from 'zustand';
import { Product, Discount } from '../types';

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

interface PosCartState {
  items: CartItem[];
  selectedDiscount: Discount | null;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  applyDiscount: (discount: Discount | null) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getGrandTotal: () => number;
}

export const usePosCartStore = create<PosCartState>((set, get) => ({
  items: [],
  selectedDiscount: null,

  addItem: (product: Product, quantity = 1) => {
    set((state) => {
      const existingIndex = state.items.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...state.items];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          subtotal: newQty * Number(product.sellingPrice),
        };
        return { items: updated };
      }
      return {
        items: [
          ...state.items,
          { product, quantity, subtotal: quantity * Number(product.sellingPrice) },
        ],
      };
    });
  },

  updateQuantity: (productId: number, quantity: number) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set((state) => ({
      items: state.items.map((item) =>
        item.product.id === productId
          ? { ...item, quantity, subtotal: quantity * Number(item.product.sellingPrice) }
          : item
      ),
    }));
  },

  removeItem: (productId: number) => {
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
    }));
  },

  applyDiscount: (discount: Discount | null) => {
    set({ selectedDiscount: discount });
  },

  clearCart: () => {
    set({ items: [], selectedDiscount: null });
  },

  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.subtotal, 0);
  },

  getDiscountAmount: () => {
    const subtotal = get().getSubtotal();
    const discount = get().selectedDiscount;
    if (!discount || subtotal < Number(discount.minPurchase)) return 0;

    if (discount.type === 'PERCENTAGE') {
      const calculated = (subtotal * Number(discount.value)) / 100;
      return discount.maxDiscount ? Math.min(calculated, Number(discount.maxDiscount)) : calculated;
    }
    return Number(discount.value);
  },

  getGrandTotal: () => {
    const subtotal = get().getSubtotal();
    const discountAmount = get().getDiscountAmount();
    return Math.max(0, subtotal - discountAmount);
  },
}));
