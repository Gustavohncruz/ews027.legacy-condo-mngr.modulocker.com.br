import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export class ComplementoItemDto {
  @IsOptional()
  @IsInt()
  idComplemento?: number;

  @IsInt()
  idTipoComplemento: number;

  @IsInt()
  ordem: number;

  @IsString()
  @IsNotEmpty({ message: 'O valor do complemento deve ser preenchido.' })
  @MaxLength(50)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  vlComplemento: string;
}

export class UsuarioMcmVinculoDto {
  @IsOptional()
  @IsString()
  uuidUsuarioMcm?: string;

  @IsInt()
  idMcm: number;

  @IsOptional()
  @IsInt()
  idGrupoUsuario?: number;

  @IsIn([0, 1])
  flUserAdm: number = 0;

  @IsIn([0, 1, 2, 3])
  stUsuario: number = 0;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ComplementoItemDto)
  complementos: ComplementoItemDto[];
}

export class CreateUsuarioDto {
  @IsString()
  @IsNotEmpty({ message: 'O campo Usuário é obrigatório.' })
  @MaxLength(50)
  @Transform(({ value }) => value?.trim().toUpperCase())
  nmUsuario: string;

  @IsString()
  @IsNotEmpty({ message: 'O campo Telefone é obrigatório.' })
  @MaxLength(30)
  @Transform(({ value }) => value?.replace(/\D/g, '')) // Equivalente ao SoNumero()
  telefone: string;

  @IsOptional()
  @IsIn([0, 1])
  flCadeirante?: number = 0;

  @IsOptional()
  @IsIn([0, 1])
  notifyWpp?: number = 0;

  @IsOptional()
  @IsInt()
  stUsuario?: number = 0;

  @IsArray()
  @ArrayMinSize(1, { message: 'É obrigatório vincular ao menos um Modulocker.' })
  @ValidateNested({ each: true })
  @Type(() => UsuarioMcmVinculoDto)
  mcms: UsuarioMcmVinculoDto[];
}

export class UpdateUsuarioDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Transform(({ value }) => value?.trim().toUpperCase())
  nmUsuario?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  @Transform(({ value }) => value?.replace(/\D/g, ''))
  telefone?: string;

  @IsOptional()
  @IsIn([0, 1])
  flCadeirante?: number;

  @IsOptional()
  @IsIn([0, 1])
  notifyWpp?: number;

  @IsOptional()
  @IsInt()
  stUsuario?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UsuarioMcmVinculoDto)
  mcms?: UsuarioMcmVinculoDto[];
}

export class FilterUsuarioDto {
  @IsOptional()
  @IsString()
  filter?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  limit?: number = 50;
}