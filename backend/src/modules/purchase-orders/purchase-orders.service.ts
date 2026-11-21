import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { POStatus, RoleName } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePurchaseOrderDto, RejectPODto } from './dto/purchase-order.dto';

@Injectable()
export class PurchaseOrdersService {
  constructor(private prisma: PrismaService) {}

  private generatePONumber(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `PO-${date}-${random}`;
  }

  async findAll(status?: POStatus) {
    const where: any = {};
    if (status) where.status = status;

    return this.prisma.purchaseOrder.findMany({
      where,
      include: {
        supplier: true,
        creator: { select: { id: true, name: true, email: true } },
        approver: { select: { id: true, name: true, email: true } },
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        creator: { select: { id: true, name: true, email: true } },
        approver: { select: { id: true, name: true, email: true } },
        items: { include: { product: true } },
        goodsReceipts: { include: { receiver: { select: { name: true } }, items: true } },
      },
    });
    if (!po) throw new NotFoundException('Purchase Order tidak ditemukan');
    return po;
  }

  async create(userId: number, dto: CreatePurchaseOrderDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Purchase Order harus memiliki minimal 1 item pesanan');
    }

    const totalAmount = dto.items.reduce(
      (sum, item) => sum + Number(item.quantityOrdered) * Number(item.unitCost),
      0,
    );

    const poNumber = this.generatePONumber();

    return this.prisma.purchaseOrder.create({
      data: {
        poNumber,
        supplierId: dto.supplierId,
        userId,
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
        notes: dto.notes,
        totalAmount,
        status: POStatus.DRAFT,
        items: {
          create: dto.items.map((item) => ({
            productId: item.productId,
            quantityOrdered: item.quantityOrdered,
            unitCost: item.unitCost,
            subtotal: item.quantityOrdered * item.unitCost,
          })),
        },
      },
      include: {
        supplier: true,
        items: { include: { product: true } },
      },
    });
  }

  async submitForApproval(id: number) {
    const po = await this.findOne(id);
    if (po.status !== POStatus.DRAFT) {
      throw new BadRequestException('Hanya PO berstatus DRAFT yang dapat diajukan untuk approval');
    }

    return this.prisma.purchaseOrder.update({
      where: { id },
      data: { status: POStatus.PENDING },
      include: { supplier: true, items: true },
    });
  }

  async approve(id: number, approverId: number) {
    const po = await this.findOne(id);
    if (po.status !== POStatus.PENDING && po.status !== POStatus.DRAFT) {
      throw new BadRequestException('Hanya PO berstatus DRAFT atau PENDING yang dapat disetujui');
    }

    return this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: POStatus.APPROVED,
        approvedById: approverId,
        rejectionReason: null,
      },
      include: { supplier: true, items: true, approver: true },
    });
  }

  async reject(id: number, approverId: number, dto: RejectPODto) {
    const po = await this.findOne(id);
    if (po.status !== POStatus.PENDING && po.status !== POStatus.DRAFT) {
      throw new BadRequestException('Hanya PO berstatus DRAFT atau PENDING yang dapat ditolak');
    }

    return this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: POStatus.REJECTED,
        approvedById: approverId,
        rejectionReason: dto.rejectionReason,
      },
      include: { supplier: true, items: true, approver: true },
    });
  }

  async cancel(id: number) {
    const po = await this.findOne(id);
    if (po.status === POStatus.RECEIVED) {
      throw new BadRequestException('PO yang barangnya sudah diterima tidak dapat dibatalkan');
    }

    return this.prisma.purchaseOrder.update({
      where: { id },
      data: { status: POStatus.CANCELED },
    });
  }
}
