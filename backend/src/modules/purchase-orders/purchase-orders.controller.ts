import { Controller, Get, Post, Patch, Body, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { POStatus, RoleName } from '@prisma/client';
import { PurchaseOrdersService } from './purchase-orders.service';
import { CreatePurchaseOrderDto, RejectPODto } from './dto/purchase-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Purchase Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('purchase-orders')
export class PurchaseOrdersController {
  constructor(private readonly poService: PurchaseOrdersService) {}

  @Get()
  @Roles(RoleName.ADMIN, RoleName.GUDANG)
  @ApiOperation({ summary: 'Daftar semua purchase order (dengan filter status)' })
  @ApiQuery({ name: 'status', enum: POStatus, required: false })
  findAll(@Query('status') status?: POStatus) {
    return this.poService.findAll(status);
  }

  @Get(':id')
  @Roles(RoleName.ADMIN, RoleName.GUDANG)
  @ApiOperation({ summary: 'Detail purchase order dan item pesanan' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.poService.findOne(id);
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.GUDANG)
  @ApiOperation({ summary: 'Buat Purchase Order baru (Status awal: DRAFT)' })
  create(@CurrentUser('id') userId: number, @Body() dto: CreatePurchaseOrderDto) {
    return this.poService.create(userId, dto);
  }

  @Patch(':id/submit')
  @Roles(RoleName.ADMIN, RoleName.GUDANG)
  @ApiOperation({ summary: 'Ajukan PO ke Admin untuk approval (Status: PENDING)' })
  submit(@Param('id', ParseIntPipe) id: number) {
    return this.poService.submitForApproval(id);
  }

  @Patch(':id/approve')
  @Roles(RoleName.ADMIN)
  @ApiOperation({ summary: 'Setujui Purchase Order (Khusus Admin)' })
  approve(@Param('id', ParseIntPipe) id: number, @CurrentUser('id') approverId: number) {
    return this.poService.approve(id, approverId);
  }

  @Patch(':id/reject')
  @Roles(RoleName.ADMIN)
  @ApiOperation({ summary: 'Tolak Purchase Order dengan alasan (Khusus Admin)' })
  reject(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') approverId: number,
    @Body() dto: RejectPODto,
  ) {
    return this.poService.reject(id, approverId, dto);
  }

  @Patch(':id/cancel')
  @Roles(RoleName.ADMIN, RoleName.GUDANG)
  @ApiOperation({ summary: 'Batalkan Purchase Order' })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.poService.cancel(id);
  }
}
