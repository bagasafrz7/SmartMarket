import { Controller, Get, Post, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import { GoodsReceiptsService } from './goods-receipts.service';
import { CreateGoodsReceiptDto } from './dto/goods-receipt.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Goods Receipts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('goods-receipts')
export class GoodsReceiptsController {
  constructor(private readonly receiptService: GoodsReceiptsService) {}

  @Get()
  @Roles(RoleName.ADMIN, RoleName.GUDANG)
  @ApiOperation({ summary: 'Daftar riwayat bukti penerimaan barang masuk' })
  findAll() {
    return this.receiptService.findAll();
  }

  @Get(':id')
  @Roles(RoleName.ADMIN, RoleName.GUDANG)
  @ApiOperation({ summary: 'Detail bukti penerimaan barang' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.receiptService.findOne(id);
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.GUDANG)
  @ApiOperation({ summary: 'Konfirmasi penerimaan barang fisik dari PO (Stok bertambah otomatis)' })
  create(@CurrentUser('id') userId: number, @Body() dto: CreateGoodsReceiptDto) {
    return this.receiptService.create(userId, dto);
  }
}
