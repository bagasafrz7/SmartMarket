import { IsNotEmpty, IsOptional, IsString, IsNumber, IsPositive, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateReceiptItemDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  productId: number;

  @ApiProperty({ example: 24 })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  quantityReceived: number;

  @ApiProperty({ example: 'Kondisi kemasan baik dan tersegel', required: false })
  @IsOptional()
  @IsString()
  conditionNotes?: string;
}

export class CreateGoodsReceiptDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty({ message: 'Nomor referensi Purchase Order wajib dipilih' })
  @IsNumber()
  purchaseOrderId: number;

  @ApiProperty({ example: 'SJ-IND-2026-9901', required: false })
  @IsOptional()
  @IsString()
  deliveryOrderNo?: string;

  @ApiProperty({ example: 'Barang diterima lengkap dan telah disusun di gudang', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [CreateReceiptItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateReceiptItemDto)
  items: CreateReceiptItemDto[];
}
