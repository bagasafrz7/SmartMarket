import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDiscountDto, UpdateDiscountDto } from './dto/discount.dto';

@Injectable()
export class DiscountsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.discount.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findActive() {
    const now = new Date();
    return this.prisma.discount.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { value: 'desc' },
    });
  }

  async findOne(id: number) {
    const discount = await this.prisma.discount.findUnique({ where: { id } });
    if (!discount) throw new NotFoundException('Diskon tidak ditemukan');
    return discount;
  }

  async checkCode(code: string, subtotal: number) {
    const now = new Date();
    const discount = await this.prisma.discount.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!discount || !discount.isActive) {
      throw new NotFoundException('Kode voucher diskon tidak ditemukan atau sudah tidak aktif');
    }

    if (now < discount.startDate || now > discount.endDate) {
      throw new BadRequestException('Masa berlaku kode voucher telah berakhir atau belum dimulai');
    }

    if (discount.usageLimit && discount.usedCount >= discount.usageLimit) {
      throw new BadRequestException('Kuota penggunaan kupon diskon ini telah habis');
    }

    if (subtotal < Number(discount.minPurchase)) {
      throw new BadRequestException(
        `Total belanja belum mencapai syarat minimum belanja (Rp ${Number(discount.minPurchase).toLocaleString('id-ID')})`,
      );
    }

    let discountAmount = 0;
    if (discount.type === 'PERCENTAGE') {
      discountAmount = (subtotal * Number(discount.value)) / 100;
      if (discount.maxDiscount && discountAmount > Number(discount.maxDiscount)) {
        discountAmount = Number(discount.maxDiscount);
      }
    } else {
      discountAmount = Number(discount.value);
    }

    return {
      discount,
      discountAmount,
      finalTotal: Math.max(0, subtotal - discountAmount),
    };
  }

  async create(dto: CreateDiscountDto) {
    const existing = await this.prisma.discount.findUnique({
      where: { code: dto.code.toUpperCase() },
    });
    if (existing) throw new ConflictException('Kode diskon sudah digunakan');

    return this.prisma.discount.create({
      data: {
        code: dto.code.toUpperCase(),
        name: dto.name,
        type: dto.type,
        value: dto.value,
        minPurchase: dto.minPurchase ?? 0,
        maxDiscount: dto.maxDiscount,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        usageLimit: dto.usageLimit,
      },
    });
  }

  async update(id: number, dto: UpdateDiscountDto) {
    await this.findOne(id);
    const data: any = { ...dto };
    if (dto.startDate) data.startDate = new Date(dto.startDate);
    if (dto.endDate) data.endDate = new Date(dto.endDate);

    return this.prisma.discount.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.discount.delete({ where: { id } });
  }
}
