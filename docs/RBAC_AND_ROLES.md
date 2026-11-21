# ROLE-BASED ACCESS CONTROL (RBAC) & PERIZINAN SISTEM

Sistem menerapkan prinsip **Role-Based Access Control (RBAC)** secara ketat di sisi Backend (NestJS Guards) dan sisi Frontend (React Protected Routes).

---

## 1. Definisi 3 Role Utama

| Role | Identitas Kode | Deskripsi Peran & Tanggung Jawab |
|---|:---:|---|
| **Administrator** | `ADMIN` | Pemilik / Super Admin dengan otoritas tertinggi: melihat analitik laba rugi, otorisasi persetujuan PO (*Approval*), manajemen akun pengguna & role, serta pengaturan diskon & toko. |
| **Kasir** | `KASIR` | Staf kasir garda depan: operasional Point of Sale (POS), scan barcode cepat, memilih diskon promosi, menerima pembayaran pelanggan, dan mencetak nota struk. |
| **Petugas Gudang** | `GUDANG` | Staf logistik persediaan: mengelola master produk, mengawasi stok menipis, membuat pesanan barang (*Purchase Order*), menerima kiriman fisik (*Goods Receipt*), dan *stock opname*. |

---

## 2. Matriks Hak Akses (RBAC Matrix)

```
Keterangan:
[FULL] = Akses Penuh (Create, Read, Update, Delete)
[READ] = Hanya Melihat / Memilih Data
[APPR] = Persetujuan / Approval Otoritas
[-]    = Diblokir / Tanpa Akses
```

| Modul & Fitur Sistem | Endpoint Prefix | Administrator | Kasir | Petugas Gudang |
|---|---|:---:|:---:|:---:|
| **Dashboard Analitik & Laba** | `/api/reports/financial` | [FULL] | [-] | [-] |
| **Dashboard Kasir / POS** | `/api/sales/shift` | [FULL] | [FULL] | [-] |
| **Dashboard Gudang & Stok** | `/api/products/inventory` | [FULL] | [-] | [FULL] |
| **Manajemen User & Role** | `/api/users`, `/api/roles` | [FULL] | [-] | [-] |
| **Master Kategori & Satuan** | `/api/categories` | [FULL] | [-] | [FULL] |
| **Master Supplier** | `/api/suppliers` | [FULL] | [-] | [FULL] |
| **Master Produk & Barcode** | `/api/products` | [FULL] | [READ] | [FULL] |
| **Master Diskon & Promo** | `/api/discounts` | [FULL] | [READ] (di POS) | [-] |
| **Buat & Edit Draft PO** | `/api/purchase-orders` | [FULL] | [-] | [FULL] |
| **Otorisasi & Approval PO** | `/api/purchase-orders/:id/approve` | [APPR] | [-] | [-] |
| **Penerimaan Barang (Goods Receipt)** | `/api/goods-receipts` | [FULL] | [-] | [FULL] |
| **Transaksi Kasir (POS Checkout)** | `/api/sales` | [FULL] | [FULL] | [-] |
| **Cetak Ulang Struk Kasir** | `/api/sales/:id/receipt` | [FULL] | [FULL] | [-] |
| **Void / Pembatalan Nota** | `/api/sales/:id/void` | [APPR] | [-] | [-] |
| **Audit Riwayat Stok (Movements)**| `/api/reports/stock-movements` | [FULL] | [-] | [FULL] |

---

## 3. Implementasi RBAC di NestJS (Backend)

Di NestJS, hak akses dikontrol menggunakan Decorator kustom `@Roles()` dan Guard `RolesGuard`:

```typescript
// src/common/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { RoleName } from '@prisma/client';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: RoleName[]) => SetMetadata(ROLES_KEY, roles);
```

```typescript
// src/common/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleName } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleName[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true; // Jika rute publik/tidak memerlukan role khusus
    }
    const { user } = context.switchToHttp().getRequest();
    if (!user || !user.role || !requiredRoles.includes(user.role.name)) {
      throw new ForbiddenException('Akses ditolak: Anda tidak memiliki izin untuk fitur ini');
    }
    return true;
  }
}
```

Contoh proteksi controller:
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('discounts')
export class DiscountsController {
  @Post()
  @Roles(RoleName.ADMIN)
  create(@Body() dto: CreateDiscountDto) { ... }

  @Get('active')
  @Roles(RoleName.ADMIN, RoleName.KASIR)
  findActiveDiscounts() { ... }
}
```

---

## 4. Implementasi Protected Route di React (Frontend)

```tsx
// src/components/auth/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

interface ProtectedRouteProps {
  allowedRoles?: ('ADMIN' | 'KASIR' | 'GUDANG')[];
}

export const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const { user, token } = useAuthStore();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};
```
