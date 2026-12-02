import { IsInt, IsString, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class UserComplementoDto {
  @IsString()
  @IsOptional()
  UUIDCOMPLEMENTO?: string;

  @IsString()
  @IsOptional()
  UUIDTIPOCOMPLEMENTO?: string;

  @IsString()
  VLCOMPLEMENTO: string;

  @IsString()
  @IsOptional()
  DSCOMPLEMENTO?: string;
}

export class IntegradorUserToMcmDto {
  @IsString()
  UUIDUSUARIO: string;

  @IsString()
  UUIDMCM: string;

  @IsInt()
  @IsOptional()
  FLUSERADM?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserComplementoDto)
  COMPLEMENTO: UserComplementoDto[];

  // Campos de retorno
  @IsString()
  @IsOptional()
  UUIDUSUARIOMCM?: string;
}