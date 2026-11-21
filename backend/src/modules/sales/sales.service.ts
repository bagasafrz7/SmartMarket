import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { StockMovementType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSaleDto } from './dto/sale.dto';

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  private generateReceiptNumber(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `TRX-${date}-${random}`;
  }

  async findAll(query?: { startDate?: string; endDate?: string; cashierId?: number }) {
    const where: any = {};

    if (query?.startDate || query?.endDate) {
      where.saleDate = {};
      if (query.startDate) where.saleDate.gte = new Date(query.startDate);
      if (query.endDate) where.saleDate.lte = new Date(query.endDate);
    }

    if (query?.cashierId) {
      where.userId = Number(query.cashierId);
    }

    return this.prisma.sale.findMany({
      where,
      include: {
        cashier: { select: { id: true, name: true } },
        discount: true,
        items: { include: { product: true } },
      },
      orderBy: { saleDate: 'desc' },
    });
  }

  async findOne(id: number) {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: {
        cashier: { select: { id: true, name: true, phone: true } },
        discount: true,
        items: { include: { product: true } },
      },
    });
    if (!sale) throw new NotFoundException('Data transaksi tidak ditemukan');
    return sale;
  }

  async create(userId: number, dto: CreateSaleDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Keranjang belanja tidak boleh kosong');
    }

    // 1. Validasi stok untuk semua item
    for (const item of dto.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });
      if (!product || !product.isActive) {
        throw new NotFoundException(`Produk dengan ID ${item.productId} tidak ditemukan`);
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Stok produk "${product.name}" tidak mencukupi (Tersisa: ${product.stock}, diminta: ${item.quantity})`,
        );
      }
    }

    // 2. Hitung subtotal
    const subtotal = dto.items.reduce(
      (sum, item) => sum + Number(item.quantity) * Number(item.unitPrice),
      0,
    );

    // 3. Kalkulasi Diskon jika ada
    let discountAmount = 0;
    let appliedDiscount: any = null;

    if (dto.discountId) {
      appliedDiscount = await this.prisma.discount.findUnique({
        where: { id: dto.discountId },
      });

      if (appliedDiscount && appliedDiscount.isActive) {
        if (subtotal >= Number(appliedDiscount.minPurchase)) {
          if (appliedDiscount.type === 'PERCENTAGE') {
            discountAmount = (subtotal * Number(appliedDiscount.value)) / 100;
            if (appliedDiscount.maxDiscount && discountAmount > Number(appliedDiscount.maxDiscount)) {
              discountAmount = Number(appliedDiscount.maxDiscount);
            }
          } else {
            discountAmount = Number(appliedDiscount.value);
          }
        }
      }
    }

    const grandTotal = Math.max(0, subtotal - discountAmount);

    if (dto.paidAmount < grandTotal) {
      throw new BadRequestException(
        `Nominal pembayaran kurang. Total: Rp ${grandTotal.toLocaleString('id-ID')}, Dibayar: Rp ${dto.paidAmount.toLocaleString('id-ID')}`,
      );
    }

    const changeAmount = dto.paidAmount - grandTotal;
    const receiptNumber = this.generateReceiptNumber();

    // 4. Jalankan Transaksi Database ACID
    return this.prisma.$transaction(async (tx) => {
      // Simpan transaksi penjualan
      const sale = await tx.sale.create({
        data: {
          receiptNumber,
          userId,
          discountId: appliedDiscount ? appliedDiscount.id : null,
          subtotal,
          discountAmount,
          taxAmount: 0,
          grandTotal,
          paidAmount: dto.paidAmount,
          changeAmount,
          paymentMethod: dto.paymentMethod,
          notes: dto.notes,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.quantity * item.unitPrice,
            })),
          },
        },
        include: {
          cashier: { select: { id: true, name: true } },
          discount: true,
          items: { include: { product: true } },
        },
      });

      // Kurangi stok barang & catat stock movements
      for (const item of dto.items) {
        const prod = await tx.product.findUnique({ where: { id: item.productId } });
        if (prod) {
          const previousStock = prod.stock;
          const currentStock = previousStock - item.quantity;

          await tx.product.update({
            where: { id: item.productId },
            data: { stock: currentStock },
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              userId,
              type: StockMovementType.OUT_SALE,
              quantity: item.quantity,
              previousStock,
              currentStock,
              referenceNo: receiptNumber,
              notes: `Penjualan Kasir #${receiptNumber}`,
            },
          });
        }
      }

      // Jika menggunakan diskon, naikkan usedCount
      if (appliedDiscount) {
        await tx.discount.update({
          where: { id: appliedDiscount.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      return sale;
    });
  }

  async getReceiptData(id: number) {
    const sale = await this.findOne(id);
    return {
      storeName: 'SMARTMARKET MINIMARKET',
      storeAddress: 'Jl. Surya Kencana No. 1, Pamulang, Tangerang Selatan',
      storePhone: '0812-3456-7890',
      receiptNumber: sale.receiptNumber,
      saleDate: sale.saleDate,
      cashierName: sale.cashier.name,
      items: sale.items.map((i) => ({
        name: i.product.name,
        quantity: i.quantity,
        unitPrice: Number(i.unitPrice),
        subtotal: Number(i.subtotal),
      })),
      subtotal: Number(sale.subtotal),
      discountName: sale.discount ? sale.discount.name : null,
      discountAmount: Number(sale.discountAmount),
      grandTotal: Number(sale.grandTotal),
      paymentMethod: sale.paymentMethod,
      paidAmount: Number(sale.paidAmount),
      changeAmount: Number(sale.changeAmount),
    };
  }
}
