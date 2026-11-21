import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/sale.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Sales (POS)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get()
  @Roles(RoleName.ADMIN, RoleName.KASIR)
  @ApiOperation({ summary: 'Daftar riwayat transaksi penjualan kasir' })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'cashierId', required: false, type: Number })
  findAll(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('cashierId') cashierId?: number,
  ) {
    return this.salesService.findAll({ startDate, endDate, cashierId });
  }

  @Get(':id')
  @Roles(RoleName.ADMIN, RoleName.KASIR)
  @ApiOperation({ summary: 'Detail transaksi penjualan per nomor nota' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.salesService.findOne(id);
  }

  @Get(':id/receipt')
  @Roles(RoleName.ADMIN, RoleName.KASIR)
  @ApiOperation({ summary: 'Format data untuk cetak struk kasir thermal printer' })
  getReceiptData(@Param('id', ParseIntPipe) id: number) {
    return this.salesService.getReceiptData(id);
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.KASIR)
  @ApiOperation({ summary: 'Proses checkout transaksi kasir POS (Kalkulasi diskon & update stok)' })
  create(@CurrentUser('id') userId: number, @Body() dto: CreateSaleDto) {
    return this.salesService.create(userId, dto);
  }
}
