import { IsString, IsNotEmpty, IsOptional, MaxLength, IsInt } from 'class-validator';

export class IntegratorUpdateDto {
  @IsString()
  @IsNotEmpty({ message: 'O campo UUIDINTEGRADOR é obrigatório.' })
  UUIDINTEGRADOR: string;

  @IsInt() @IsOptional() IDINTEGRADOR?: number;
  
  // Limites correspondentes ao `Copy` do Delphi
  @IsString() @IsOptional() @MaxLength(50) NMINTEGRADOR?: string;
  @IsString() @IsOptional() @MaxLength(20) TELEFONE?: string;
  @IsString() @IsOptional() @MaxLength(50) EMAIL?: string;
  @IsString() @IsOptional() @MaxLength(200) CONTATO?: string;
  @IsString() @IsOptional() @MaxLength(200) OBS?: string;
}