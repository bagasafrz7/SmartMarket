# PERANCANGAN BASIS DATA & PRISMA SCHEMA

Sistem menggunakan database relasional **MySQL** yang dikelola melalui **Prisma ORM** di NestJS dengan pengetikan statis penuh (*Type-safe Database Client*).

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o{ purchase_orders : "created_by (gudang)"
    users ||--o{ purchase_orders : "approved_by (admin)"
    users ||--o{ goods_receipts : "received_by (gudang)"
    users ||--o{ sales : "processed_by (kasir)"
    roles ||--o{ users : "assigned_to"

    suppliers ||--o{ purchase_orders : "supplied_to"
    categories ||--o{ products : "categorizes"

    purchase_orders ||--|{ purchase_order_items : "contains"
    products ||--o{ purchase_order_items : "ordered_in"

    purchase_orders ||--o{ goods_receipts : "referenced_in"
    goods_receipts ||--|{ goods_receipt_items : "contains"
    products ||--o{ goods_receipt_items : "received_in"

    discounts ||--o{ sales : "applied_to"
    sales ||--|{ sale_items : "contains"
    products ||--o{ sale_items : "sold_in"

    products ||--o{ stock_movements : "tracked_in"
    users ||--o{ stock_movements : "recorded_by"
```

---

## 2. Definisi Prisma Schema (`schema.prisma`)

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum RoleName {
  ADMIN
  KASIR
  GUDANG
}

enum DiscountType {
  PERCENTAGE
  FIXED
}

enum POStatus {
  DRAFT
  PENDING
  APPROVED
  REJECTED
  RECEIVED
  CANCELED
}

enum PaymentMethod {
  CASH
  QRIS
  TRANSFER
}

enum StockMovementType {
  IN_PURCHASE
  OUT_SALE
  ADJUSTMENT_IN
  ADJUSTMENT_OUT
  RETURN
}

model Role {
  id          Int      @id @default(autoincrement())
  name        RoleName @unique
  description String?
  users       User[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("roles")
}

model User {
  id           Int       @id @default(autoincrement())
  roleId       Int
  role         Role      @relation(fields: [roleId], references: [id])
  name         String
  email        String    @unique
  password     String
  phone        String?
  isActive     Boolean   @default(true)
  
  // Relasi
  salesCreated      Sale[]
  poCreated         PurchaseOrder[]  @relation("POCreator")
  poApproved        PurchaseOrder[]  @relation("POApprover")
  receiptsCreated   GoodsReceipt[]
  stockMovements    StockMovement[]

  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  @@map("users")
}

model Category {
  id          Int       @id @default(autoincrement())
  code        String    @unique
  name        String
  description String?
  products    Product[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@map("categories")
}

model Supplier {
  id             Int             @id @default(autoincrement())
  code           String          @unique
  name           String
  contactPerson  String?
  phone          String
  email          String?
  address        String?
  purchaseOrders PurchaseOrder[]
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt

  @@map("suppliers")
}

model Product {
  id             Int                 @id @default(autoincrement())
  categoryId     Int
  category       Category            @relation(fields: [categoryId], references: [id])
  barcode        String              @unique
  name           String
  purchasePrice  Decimal             @db.Decimal(12, 2)
  sellingPrice   Decimal             @db.Decimal(12, 2)
  stock          Int                 @default(0)
  minStock       Int                 @default(5)
  unit           String              @default("PCS")
  imageUrl       String?
  isActive       Boolean             @default(true)

  // Relasi
  poItems        PurchaseOrderItem[]
  receiptItems   GoodsReceiptItem[]
  saleItems      SaleItem[]
  stockMovements StockMovement[]

  createdAt      DateTime            @default(now())
  updatedAt      DateTime            @updatedAt

  @@map("products")
}

model Discount {
  id           Int          @id @default(autoincrement())
  code         String       @unique
  name         String
  type         DiscountType @default(PERCENTAGE)
  value        Decimal      @db.Decimal(10, 2)
  minPurchase  Decimal      @default(0) @db.Decimal(12, 2)
  maxDiscount  Decimal?     @db.Decimal(12, 2)
  startDate    DateTime
  endDate      DateTime
  usageLimit   Int?
  usedCount    Int          @default(0)
  isActive     Boolean      @default(true)
  
  sales        Sale[]

  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt

  @@map("discounts")
}

model PurchaseOrder {
  id              Int                 @id @default(autoincrement())
  poNumber        String              @unique
  supplierId      Int
  supplier        Supplier            @relation(fields: [supplierId], references: [id])
  userId          Int                 // Staf gudang pembuat
  creator         User                @relation("POCreator", fields: [userId], references: [id])
  approvedById    Int?                // Admin yang menyetujui
  approver        User?               @relation("POApprover", fields: [approvedById], references: [id])
  orderDate       DateTime            @default(now())
  expectedDate    DateTime?
  totalAmount     Decimal             @default(0) @db.Decimal(14, 2)
  status          POStatus            @default(DRAFT)
  rejectionReason String?
  notes           String?
  
  items           PurchaseOrderItem[]
  goodsReceipts   GoodsReceipt[]

  createdAt       DateTime            @default(now())
  updatedAt       DateTime            @updatedAt

  @@map("purchase_orders")
}

model PurchaseOrderItem {
  id               Int           @id @default(autoincrement())
  purchaseOrderId  Int
  purchaseOrder    PurchaseOrder @relation(fields: [purchaseOrderId], references: [id], onDelete: Cascade)
  productId        Int
  product          Product       @relation(fields: [productId], references: [id])
  quantityOrdered  Int
  quantityReceived Int           @default(0)
  unitCost         Decimal       @db.Decimal(12, 2)
  subtotal         Decimal       @db.Decimal(14, 2)

  @@map("purchase_order_items")
}

model GoodsReceipt {
  id                 Int                @id @default(autoincrement())
  receiptNumber      String             @unique
  purchaseOrderId    Int
  purchaseOrder      PurchaseOrder      @relation(fields: [purchaseOrderId], references: [id])
  receivedById       Int
  receiver           User               @relation(fields: [receivedById], references: [id])
  receivedDate       DateTime           @default(now())
  deliveryOrderNo    String?            // Nomor Surat Jalan Supplier
  notes              String?
  
  items              GoodsReceiptItem[]

  createdAt          DateTime           @default(now())
  updatedAt          DateTime           @updatedAt

  @@map("goods_receipts")
}

model GoodsReceiptItem {
  id               Int          @id @default(autoincrement())
  goodsReceiptId   Int
  goodsReceipt     GoodsReceipt @relation(fields: [goodsReceiptId], references: [id], onDelete: Cascade)
  productId        Int
  product          Product      @relation(fields: [productId], references: [id])
  quantityReceived Int
  conditionNotes   String?

  @@map("goods_receipt_items")
}

model Sale {
  id             Int           @id @default(autoincrement())
  receiptNumber  String        @unique
  userId         Int           // Kasir
  cashier        User          @relation(fields: [userId], references: [id])
  discountId     Int?
  discount       Discount?     @relation(fields: [discountId], references: [id])
  saleDate       DateTime      @default(now())
  subtotal       Decimal       @db.Decimal(14, 2)
  discountAmount Decimal       @default(0) @db.Decimal(12, 2)
  taxAmount      Decimal       @default(0) @db.Decimal(12, 2)
  grandTotal     Decimal       @db.Decimal(14, 2)
  paidAmount     Decimal       @db.Decimal(14, 2)
  changeAmount   Decimal       @default(0) @db.Decimal(14, 2)
  paymentMethod  PaymentMethod @default(CASH)
  notes          String?
  
  items          SaleItem[]

  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  @@map("sales")
}

model SaleItem {
  id         Int      @id @default(autoincrement())
  saleId     Int
  sale       Sale     @relation(fields: [saleId], references: [id], onDelete: Cascade)
  productId  Int
  product    Product  @relation(fields: [productId], references: [id])
  quantity   Int
  unitPrice  Decimal  @db.Decimal(12, 2)
  subtotal   Decimal  @db.Decimal(14, 2)

  @@map("sale_items")
}

model StockMovement {
  id             Int               @id @default(autoincrement())
  productId      Int
  product        Product           @relation(fields: [productId], references: [id])
  userId         Int
  user           User              @relation(fields: [userId], references: [id])
  type           StockMovementType
  quantity       Int
  previousStock  Int
  currentStock   Int
  referenceNo    String?           // Nomor Nota atau Nomor PO
  notes          String?
  createdAt      DateTime          @default(now())

  @@map("stock_movements")
}
```
