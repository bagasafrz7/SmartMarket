import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'KAT-MKN' })
  @IsNotEmpty({ message: 'Kode kategori tidak boleh kosong' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Makanan & Snack' })
  @IsNotEmpty({ message: 'Nama kategori tidak boleh kosong' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Aneka camilan, roti, dan makanan instan', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateCategoryDto {
  @ApiProperty({ example: 'Makanan & Camilan', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'Deskripsi baru', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
