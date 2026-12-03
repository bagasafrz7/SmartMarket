export type RoleName = 'ADMIN' | 'KASIR' | 'GUDANG';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: {
    id?: number;
    name: RoleName;
    description?: string;
  } | RoleName | any;
  isActive?: boolean;
}

export interface Category {
  id: number;
  code: string;
  name: string;
  description?: string;
  _count?: {
    products: number;
  };
}

export interface Supplier {
  id: number;
  code: string;
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  address?: string;
  _count?: {
    purchaseOrders: number;
  };
}

export interface Product {
  id: number;
  categoryId: number;
  category?: Category;
  barcode: string;
  name: string;
  purchasePrice: number | string;
  sellingPrice: number | string;
  stock: number;
  minStock: number;
  unit: string;
  imageUrl?: string;
  isActive: boolean;
}

export type DiscountType = 'PERCENTAGE' | 'FIXED';

export interface Discount {
  id: number;
  code: string;
  name: string;
  type: DiscountType;
  value: number | string;
  minPurchase: number | string;
  maxDiscount?: number | string;
  startDate: string;
  endDate: string;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
}

export type POStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'RECEIVED' | 'CANCELED';

export interface PurchaseOrderItem {
  id: number;
  productId: number;
  product?: Product;
  quantityOrdered: number;
  quantityReceived: number;
  unitCost: number | string;
  subtotal: number | string;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplierId: number;
  supplier: Supplier;
  userId: number;
  creator: { id: number; name: string; email: string };
  approvedById?: number;
  approver?: { id: number; name: string; email: string };
  orderDate: string;
  expectedDate?: string;
  totalAmount: number | string;
  status: POStatus;
  rejectionReason?: string;
  notes?: string;
  items: PurchaseOrderItem[];
  createdAt: string;
}

export interface GoodsReceiptItem {
  id: number;
  productId: number;
  product?: Product;
  quantityReceived: number;
  conditionNotes?: string;
}

export interface GoodsReceipt {
  id: number;
  receiptNumber: string;
  purchaseOrderId: number;
  purchaseOrder?: PurchaseOrder;
  receivedById: number;
  receiver: { id: number; name: string };
  receivedDate: string;
  deliveryOrderNo?: string;
  notes?: string;
  items: GoodsReceiptItem[];
  createdAt: string;
}

export interface SaleItem {
  id: number;
  productId: number;
  product: Product;
  quantity: number;
  unitPrice: number | string;
  subtotal: number | string;
}

export interface Sale {
  id: number;
  receiptNumber: string;
  userId: number;
  cashier: { id: number; name: string };
  discountId?: number;
  discount?: Discount;
  saleDate: string;
  subtotal: number | string;
  discountAmount: number | string;
  taxAmount: number | string;
  grandTotal: number | string;
  paidAmount: number | string;
  changeAmount: number | string;
  paymentMethod: 'CASH' | 'QRIS' | 'TRANSFER';
  notes?: string;
  items: SaleItem[];
}

export interface DashboardSummary {
  todayRevenue: number;
  todayTransactions: number;
  todayGrossProfit: number;
  totalProducts: number;
  lowStockCount: number;
  pendingPOCount: number;
  weeklyTrend: { date: string; revenue: number }[];
}
