import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardSummary() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Total penjualan hari ini
    const todaySales = await this.prisma.sale.findMany({
      where: { saleDate: { gte: today } },
      include: { items: { include: { product: true } } },
    });

    const todayRevenue = todaySales.reduce((sum, s) => sum + Number(s.grandTotal), 0);
    const todayTransactions = todaySales.length;

    // Hitung estimasi laba kotor hari ini
    let todayCostOfGoods = 0;
    for (const sale of todaySales) {
      for (const item of sale.items) {
        todayCostOfGoods += Number(item.product.purchasePrice) * item.quantity;
      }
    }
    const todayGrossProfit = Math.max(0, todayRevenue - todayCostOfGoods);

    // 2. Total barang & peringatan stok menipis
    const totalProducts = await this.prisma.product.count({ where: { isActive: true } });
    const allProducts = await this.prisma.product.findMany({ where: { isActive: true } });
    const lowStockCount = allProducts.filter((p) => p.stock <= p.minStock).length;

    // 3. Purchase order yang menunggu persetujuan
    const pendingPOCount = await this.prisma.purchaseOrder.count({
      where: { status: 'PENDING' },
    });

    // 4. Riwayat penjualan 7 hari terakhir untuk grafik
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const weeklySales = await this.prisma.sale.findMany({
      where: { saleDate: { gte: sevenDaysAgo } },
      orderBy: { saleDate: 'asc' },
    });

    const dailyTrendsMap = new Map<string, number>();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      dailyTrendsMap.set(key, 0);
    }

    for (const s of weeklySales) {
      const key = s.saleDate.toISOString().slice(0, 10);
      if (dailyTrendsMap.has(key)) {
        dailyTrendsMap.set(key, dailyTrendsMap.get(key)! + Number(s.grandTotal));
      }
    }

    const weeklyTrend = Array.from(dailyTrendsMap.entries()).map(([date, revenue]) => ({
      date,
      revenue,
    }));

    return {
      todayRevenue,
      todayTransactions,
      todayGrossProfit,
      totalProducts,
      lowStockCount,
      pendingPOCount,
      weeklyTrend,
    };
  }

  async getStockMovements(query?: { productId?: number; limit?: number }) {
    const where: any = {};
    if (query?.productId) where.productId = Number(query.productId);

    return this.prisma.stockMovement.findMany({
      where,
      include: {
        product: { select: { id: true, name: true, barcode: true, unit: true } },
        user: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: query?.limit ? Number(query.limit) : 50,
    });
  }
}
