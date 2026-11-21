import { IsNotEmpty, IsOptional, IsString, IsEnum, IsNumber, IsPositive, Min, IsDateString, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DiscountType } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateDiscountDto {
  @ApiProperty({ example: 'HEMAT10' })
  @IsNotEmpty({ message: 'Kode diskon / kupon wajib diisi' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Promo Belanja Hemat 10%' })
  @IsNotEmpty({ message: 'Nama diskon wajib diisi' })
  @IsString()
  name: string;

  @ApiProperty({ enum: DiscountType, example: DiscountType.PERCENTAGE })
  @IsEnum(DiscountType)
  type: DiscountType;

  @ApiProperty({ example: 10, description: '10 untuk 10%, atau 5000 untuk Rp 5.000' })
  @IsNotEmpty({ message: 'Nilai diskon wajib diisi' })
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  value: number;

  @ApiProperty({ example: 50000, description: 'Minimal belanja agar diskon berlaku' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minPurchase?: number;

  @ApiProperty({ example: 20000, required: false, description: 'Maksimal potongan untuk diskon persentase' })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  maxDiscount?: number;

  @ApiProperty({ example: '2026-01-01T00:00:00.000Z' })
  @IsNotEmpty({ message: 'Tanggal mulai wajib diisi' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-12-31T23:59:59.000Z' })
  @IsNotEmpty({ message: 'Tanggal berakhir wajib diisi' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ example: 100, required: false, description: 'Kuota penggunaan' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  usageLimit?: number;
}

export class UpdateDiscountDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  value?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minPurchase?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  maxDiscount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  usageLimit?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
