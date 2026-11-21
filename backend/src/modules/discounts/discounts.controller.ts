import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import { DiscountsService } from './discounts.service';
import { CreateDiscountDto, UpdateDiscountDto } from './dto/discount.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Discounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('discounts')
export class DiscountsController {
  constructor(private readonly discountsService: DiscountsService) {}

  @Get()
  @Roles(RoleName.ADMIN)
  @ApiOperation({ summary: 'Daftar semua master diskon & promo (Admin)' })
  findAll() {
    return this.discountsService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Daftar promo aktif yang dapat dipilih langsung di POS' })
  findActive() {
    return this.discountsService.findActive();
  }

  @Get('check/:code')
  @ApiOperation({ summary: 'Validasi kode voucher diskon terhadap nominal belanja' })
  @ApiQuery({ name: 'subtotal', type: Number, required: true })
  checkCode(@Param('code') code: string, @Query('subtotal') subtotal: number) {
    return this.discountsService.checkCode(code, Number(subtotal));
  }

  @Get(':id')
  @Roles(RoleName.ADMIN)
  @ApiOperation({ summary: 'Detail diskon' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.discountsService.findOne(id);
  }

  @Post()
  @Roles(RoleName.ADMIN)
  @ApiOperation({ summary: 'Buat master diskon baru' })
  create(@Body() dto: CreateDiscountDto) {
    return this.discountsService.create(dto);
  }

  @Put(':id')
  @Roles(RoleName.ADMIN)
  @ApiOperation({ summary: 'Perbarui parameter diskon' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDiscountDto) {
    return this.discountsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN)
  @ApiOperation({ summary: 'Hapus master diskon' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.discountsService.remove(id);
  }
}
