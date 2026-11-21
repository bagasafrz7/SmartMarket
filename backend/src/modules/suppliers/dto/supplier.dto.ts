import { IsNotEmpty, IsOptional, IsString, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSupplierDto {
  @ApiProperty({ example: 'SUP-IND' })
  @IsNotEmpty({ message: 'Kode supplier tidak boleh kosong' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'PT Indofood Sukses Makmur' })
  @IsNotEmpty({ message: 'Nama supplier tidak boleh kosong' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Budi Santoso', required: false })
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiProperty({ example: '081234567890' })
  @IsNotEmpty({ message: 'Nomor telepon wajib diisi' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'sales@indofood.com', required: false })
  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid' })
  email?: string;

  @ApiProperty({ example: 'Jl. Sudirman No. 45, Jakarta', required: false })
  @IsOptional()
  @IsString()
  address?: string;
}

export class UpdateSupplierDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;
}
