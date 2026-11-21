import { IsNotEmpty, IsOptional, IsString, IsNumber, IsPositive, IsArray, ValidateNested, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreatePOItemDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  productId: number;

  @ApiProperty({ example: 24 })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  quantityOrdered: number;

  @ApiProperty({ example: 2800 })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  unitCost: number;
}

export class CreatePurchaseOrderDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty({ message: 'Supplier wajib dipilih' })
  @IsNumber()
  supplierId: number;

  @ApiProperty({ example: '2026-11-25T00:00:00.000Z', required: false })
  @IsOptional()
  @IsDateString()
  expectedDate?: string;

  @ApiProperty({ example: 'Restock kebutuhan mie instan dan minyak goreng', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [CreatePOItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePOItemDto)
  items: CreatePOItemDto[];
}

export class RejectPODto {
  @ApiProperty({ example: 'Alokasi anggaran belanja pengadaan bulan ini telah melebihi batas' })
  @IsNotEmpty({ message: 'Alasan penolakan wajib dicantumkan' })
  @IsString()
  rejectionReason: string;
}
