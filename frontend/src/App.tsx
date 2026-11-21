import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { PosPage } from './pages/PosPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProductsPage } from './pages/ProductsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { SuppliersPage } from './pages/SuppliersPage';
import { DiscountsPage } from './pages/DiscountsPage';
import { PurchaseOrdersPage } from './pages/PurchaseOrdersPage';
import { GoodsReceiptsPage } from './pages/GoodsReceiptsPage';
import { SalesHistoryPage } from './pages/SalesHistoryPage';
import { UsersPage } from './pages/UsersPage';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman Login Publik */}
        <Route path="/login" element={<LoginPage />} />

        {/* Layar Kasir POS (Bisa diakses Admin & Kasir) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'KASIR']} />}>
          <Route element={<AppLayout />}>
            <Route path="/pos" element={<PosPage />} />
          </Route>
        </Route>

        {/* Dashboard Admin (Hanya Admin) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>
        </Route>

        {/* Master Data Produk & Barcode (Semua Role Berhak Melihat) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'KASIR', 'GUDANG']} />}>
          <Route element={<AppLayout />}>
            <Route path="/products" element={<ProductsPage />} />
          </Route>
        </Route>

        {/* Master Kategori & Supplier (Admin & Gudang) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'GUDANG']} />}>
          <Route element={<AppLayout />}>
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />
          </Route>
        </Route>

        {/* Master Diskon & Promo (Admin & Kasir) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'KASIR']} />}>
          <Route element={<AppLayout />}>
            <Route path="/discounts" element={<DiscountsPage />} />
          </Route>
        </Route>

        {/* Purchase Orders & Goods Receipts (Admin & Gudang) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'GUDANG']} />}>
          <Route element={<AppLayout />}>
            <Route path="/purchase-orders" element={<PurchaseOrdersPage />} />
            <Route path="/goods-receipts" element={<GoodsReceiptsPage />} />
          </Route>
        </Route>

        {/* Riwayat Penjualan (Admin & Kasir) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'KASIR']} />}>
          <Route element={<AppLayout />}>
            <Route path="/sales-history" element={<SalesHistoryPage />} />
          </Route>
        </Route>

        {/* User Management & RBAC (Hanya Admin) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<AppLayout />}>
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>

        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
