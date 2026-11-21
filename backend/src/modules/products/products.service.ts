import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query?: { search?: string; categoryId?: number; lowStock?: boolean }) {
    const where: any = { isActive: true };

    if (query?.search) {
      where.OR = [
        { name: { contains: query.search } },
        { barcode: { contains: query.search } },
      ];
    }

    if (query?.categoryId) {
      where.categoryId = Number(query.categoryId);
    }

    const products = await this.prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { name: 'asc' },
    });

    if (query?.lowStock) {
      return products.filter((p) => p.stock <= p.minStock);
    }

    return products;
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) throw new NotFoundException('Produk tidak ditemukan');
    return product;
  }

  async findByBarcode(barcode: string) {
    const product = await this.prisma.product.findUnique({
      where: { barcode },
      include: { category: true },
    });
    if (!product) throw new NotFoundException(`Produk dengan barcode ${barcode} tidak ditemukan`);
    return product;
  }

  async create(dto: CreateProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { barcode: dto.barcode },
    });
    if (existing) throw new ConflictException('Barcode/SKU produk sudah terdaftar');

    return this.prisma.product.create({
      data: {
        categoryId: dto.categoryId,
        barcode: dto.barcode,
        name: dto.name,
        purchasePrice: dto.purchasePrice,
        sellingPrice: dto.sellingPrice,
        stock: dto.stock ?? 0,
        minStock: dto.minStock ?? 5,
        unit: dto.unit ?? 'PCS',
        imageUrl: dto.imageUrl,
      },
      include: { category: true },
    });
  }

  async update(id: number, dto: UpdateProductDto) {
    await this.findOne(id);
    return this.prisma.product.update({
      where: { id },
      data: dto,
      include: { category: true },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    // Soft delete
    return this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getLowStock() {
    const products = await this.prisma.product.findMany({
      where: { isActive: true },
      include: { category: true },
    });
    return products.filter((p) => p.stock <= p.minStock);
  }
}
