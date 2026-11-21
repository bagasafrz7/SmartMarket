import { IsNotEmpty, IsOptional, IsString, IsNumber, IsPositive, Min, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty({ message: 'Kategori wajib dipilih' })
  @IsNumber()
  @Type(() => Number)
  categoryId: number;

  @ApiProperty({ example: '8992388112233' })
  @IsNotEmpty({ message: 'Barcode / SKU wajib diisi' })
  @IsString()
  barcode: string;

  @ApiProperty({ example: 'Indomie Goreng Spesial 85g' })
  @IsNotEmpty({ message: 'Nama produk wajib diisi' })
  @IsString()
  name: string;

  @ApiProperty({ example: 2800 })
  @IsNotEmpty({ message: 'Harga modal/beli wajib diisi' })
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  purchasePrice: number;

  @ApiProperty({ example: 3500 })
  @IsNotEmpty({ message: 'Harga jual wajib diisi' })
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  sellingPrice: number;

  @ApiProperty({ example: 100, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  stock?: number;

  @ApiProperty({ example: 10, default: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minStock?: number;

  @ApiProperty({ example: 'BKS', default: 'PCS' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-indomie.jpg', required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;
}

export class UpdateProductDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  categoryId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  purchasePrice?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  sellingPrice?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minStock?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
