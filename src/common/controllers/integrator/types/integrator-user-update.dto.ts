import { IsInt, IsString, IsNotEmpty, Matches, MinLength, IsOptional } from 'class-validator';

export class IntegratorUserUpdateDto {
  @IsString()
  @IsNotEmpty()
  NOME: string;

  @IsString()
  @Matches(/^[0-9]+$/, { message: 'Telefone inválido (formato não numérico ou vazio).' })
  @MinLength(10, { message: 'Telefone inválido (quantidade de dígitos insuficiente).' })
  TELEFONE: string;

  @IsString()
  @IsNotEmpty()
  UUIDUSUARIO: string;

  @IsInt()
  FLCADEIRANTE: number;

  @IsInt()
  FLRECEIVEINCOMMONBOXES: number;

  @IsInt()
  @IsOptional()
  FLUSERADM?: number;
}