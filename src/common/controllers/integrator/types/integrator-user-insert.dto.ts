import { IsString, IsArray, ValidateNested, IsOptional, IsNumber, MinLength, Matches } from 'class-validator';
import { Type } from 'class-transformer';

export class UserDto {
  @IsString()
  @MinLength(2, { message: 'Nome do usuario deve ser informado.' })
  NOME: string;

  @IsString()
  @Matches(/^[0-9]{10,}$/, { message: 'Telefone inválido.' })
  TELEFONE: string;

  @IsOptional()
  @IsNumber()
  FLCADEIRANTE?: number;

  @IsOptional()
  @IsNumber()
  FLUSERADM?: number;

  @IsOptional()
  @IsNumber()
  FLRECEIVEINCOMMONBOXES?: number;
}

export class IntegratorUserInsertDto {
  @IsString()
  UUIDINTEGRADOR: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserDto)
  USUARIO: UserDto[];
}