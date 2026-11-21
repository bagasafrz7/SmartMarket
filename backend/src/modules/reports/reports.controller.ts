import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Reports & Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  @Roles(RoleName.ADMIN)
  @ApiOperation({ summary: 'Ringkasan analitik dashboard admin (Omzet, laba kotor, stok, grafik)' })
  getDashboardSummary() {
    return this.reportsService.getDashboardSummary();
  }

  @Get('stock-movements')
  @Roles(RoleName.ADMIN, RoleName.GUDANG)
  @ApiOperation({ summary: 'Audit riwayat keluar-masuk barang (Stock Movements)' })
  @ApiQuery({ name: 'productId', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getStockMovements(@Query('productId') productId?: number, @Query('limit') limit?: number) {
    return this.reportsService.getStockMovements({ productId, limit });
  }
}
