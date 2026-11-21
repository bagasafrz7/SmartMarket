import { IsNotEmpty, IsOptional, IsString, IsNumber, IsPositive, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateSaleItemDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  productId: number;

  @ApiProperty({ example: 2 })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  quantity: number;

  @ApiProperty({ example: 3500 })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  unitPrice: number;
}

export class CreateSaleDto {
  @ApiProperty({ example: 1, required: false, description: 'ID Diskon jika memilih promo aktif' })
  @IsOptional()
  @IsNumber()
  discountId?: number;

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.CASH })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiProperty({ example: 50000, description: 'Nominal uang tunai yang diserahkan pelanggan' })
  @IsNotEmpty({ message: 'Nominal pembayaran wajib diisi' })
  @IsNumber()
  @IsPositive()
  paidAmount: number;

  @ApiProperty({ example: 'Catatan kasir', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [CreateSaleItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSaleItemDto)
  items: CreateSaleItemDto[];
}
