import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { POStatus, StockMovementType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateGoodsReceiptDto } from './dto/goods-receipt.dto';

@Injectable()
export class GoodsReceiptsService {
  constructor(private prisma: PrismaService) {}

  private generateReceiptNumber(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `GR-${date}-${random}`;
  }

  async findAll() {
    return this.prisma.goodsReceipt.findMany({
      include: {
        purchaseOrder: { include: { supplier: true } },
        receiver: { select: { id: true, name: true, email: true } },
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const receipt = await this.prisma.goodsReceipt.findUnique({
      where: { id },
      include: {
        purchaseOrder: { include: { supplier: true, items: true } },
        receiver: { select: { id: true, name: true, email: true } },
        items: { include: { product: true } },
      },
    });
    if (!receipt) throw new NotFoundException('Bukti Penerimaan Barang tidak ditemukan');
    return receipt;
  }

  async create(userId: number, dto: CreateGoodsReceiptDto) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: dto.purchaseOrderId },
      include: { items: true },
    });

    if (!po) throw new NotFoundException('Purchase Order tidak ditemukan');
    if (po.status !== POStatus.APPROVED && po.status !== POStatus.PENDING) {
      throw new BadRequestException('Hanya PO yang berstatus APPROVED yang dapat diterima barangnya');
    }

    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Minimal harus ada 1 item barang yang diterima');
    }

    const receiptNumber = this.generateReceiptNumber();

    // Jalankan transaksi database (ACID)
    return this.prisma.$transaction(async (tx) => {
      // 1. Buat Goods Receipt
      const receipt = await tx.goodsReceipt.create({
        data: {
          receiptNumber,
          purchaseOrderId: dto.purchaseOrderId,
          receivedById: userId,
          deliveryOrderNo: dto.deliveryOrderNo,
          notes: dto.notes,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantityReceived: item.quantityReceived,
              conditionNotes: item.conditionNotes,
            })),
          },
        },
        include: { items: true },
      });

      // 2. Tambah stok produk & catat stock movement untuk tiap item
      for (const item of dto.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (product) {
          const previousStock = product.stock;
          const currentStock = previousStock + item.quantityReceived;

          await tx.product.update({
            where: { id: item.productId },
            data: { stock: currentStock },
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              userId,
              type: StockMovementType.IN_PURCHASE,
              quantity: item.quantityReceived,
              previousStock,
              currentStock,
              referenceNo: receiptNumber,
              notes: `Penerimaan Barang PO ${po.poNumber}`,
            },
          });

          // Update qty received di purchase_order_items
          const poItem = po.items.find((p) => p.productId === item.productId);
          if (poItem) {
            await tx.purchaseOrderItem.update({
              where: { id: poItem.id },
              data: { quantityReceived: poItem.quantityReceived + item.quantityReceived },
            });
          }
        }
      }

      // 3. Update status PO menjadi RECEIVED
      await tx.purchaseOrder.update({
        where: { id: po.id },
        data: { status: POStatus.RECEIVED },
      });

      return receipt;
    });
  }
}
