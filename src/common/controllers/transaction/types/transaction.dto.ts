import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";
import { MlCredencialInterface, MlLocacaoInterface, MlTransacaoInterface } from "./transaction.interface";

export class MlTransacaoDTO implements MlTransacaoInterface {
  @ApiPropertyOptional({
    description: "ID da Transação (Identity)",
    example: 1,
  })
  @IsOptional()
  @IsInt()
  idTransacao?: number;

  @ApiPropertyOptional({
    description: "ID do usuário de origem",
    example: 100,
  })
  @IsOptional()
  @IsInt()
  idUsuarioSource?: number;

  @ApiPropertyOptional({
    description: "ID do usuário de destino",
    example: 200,
  })
  @IsOptional()
  @IsInt()
  idUsuarioDest?: number;

  @ApiPropertyOptional({
    description: "Data e hora da transação",
    type: Date,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhTransacao?: Date;

  @ApiPropertyOptional({
    description: "Tipo de transação",
    example: 1,
  })
  @IsOptional()
  @IsInt()
  tpTransacao?: number;

  @ApiPropertyOptional({
    description: "Forma de envio",
    example: 0,
  })
  @IsOptional()
  @IsInt()
  formaEnvio?: number;

  @ApiPropertyOptional({
    description: "Forma de retirada",
    example: 0,
  })
  @IsOptional()
  @IsInt()
  formaRetirada?: number;

  @ApiPropertyOptional({
    description: "Origem da transação",
    example: 0,
  })
  @IsOptional()
  @IsInt()
  origem?: number;

  @ApiPropertyOptional({
    description: "Status da transação",
    example: 0,
  })
  @IsOptional()
  @IsInt()
  stTransacao?: number;

  @ApiPropertyOptional({
    description: "Senha/Password da transação",
    example: "senha123",
  })
  @IsOptional()
  @IsString()
  psw?: string;

  @ApiPropertyOptional({
    description: "Data e hora da comunicação",
    type: Date,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhComm?: Date;

  @ApiPropertyOptional({
    description: "Comprovante da transação",
    example: "comp_123456",
  })
  @IsOptional()
  @IsString()
  comprovante?: string;

  @ApiPropertyOptional({
    description: "Data do status da transação",
    type: Date,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dtStTransacao?: Date;

  @ApiPropertyOptional({
    description: "UUID da transação",
    example: "550E8400-E29B-41D4-A716-446655440000",
  })
  @IsOptional()
  @IsUUID()
  uuidTransacao?: string;

  @ApiPropertyOptional({
    description: "ID do Entregador",
    example: 5,
  })
  @IsOptional()
  @IsInt()
  entregador?: number;

  @ApiPropertyOptional({
    description: "Modo de delivery",
    example: 1,
  })
  @IsOptional()
  @IsInt()
  deliveryMode?: number;

  @ApiPropertyOptional({
    description: "Flag de notificação",
    example: 0,
  })
  @IsOptional()
  @IsInt()
  flgNotif?: number;

  @ApiPropertyOptional({
    description: "Data de validade",
    example: 0,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhValidity?: Date;
}

export class MlLocacaoDTO implements MlLocacaoInterface{
  @ApiPropertyOptional({
    description: "ID da Locação (Identity)",
    example: 1,
  })
  @IsOptional()
  @IsInt()
  idLocacao?: number;

  @ApiProperty({
    description: "ID da transação associada",
    example: 10,
  })
  @IsNotEmpty()
  @IsInt()
  idTransacao: number;

  @ApiProperty({
    description: "ID do Box",
    example: 2,
  })
  @IsNotEmpty()
  @IsInt()
  idBox: number;

  @ApiPropertyOptional({
    description: "Data e hora de início",
    type: Date,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhInicio?: Date;

  @ApiPropertyOptional({
    description: "Data e hora de fim",
    type: Date,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhFim?: Date;

  @ApiPropertyOptional({
    description: "QRCode gerado para locação",
    example: "qrcode_data_string",
  })
  @IsOptional()
  @IsString()
  qrCode?: string;

  @ApiPropertyOptional({
    description: "ID do MCM",
    example: 1,
  })
  @IsOptional()
  @IsInt()
  idMcm?: number;

  @ApiPropertyOptional({
    description: "Data e hora início COMM",
    type: Date,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhInicioComm?: Date;

  @ApiPropertyOptional({
    description: "Data e hora fim COMM",
    type: Date,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhFimComm?: Date;
}

export class MlCredencialDTO implements MlCredencialInterface{
  @ApiPropertyOptional({
    description: "ID da Credencial (Identity)",
    example: 1,
  })
  @IsOptional()
  @IsInt()
  idCredencial?: number;

  @ApiProperty({
    description: "ID da transação associada",
    example: 10,
  })
  @IsNotEmpty()
  @IsInt()
  idTransacao: number;

  @ApiProperty({
    description: "ID do usuário associado",
    example: 100,
  })
  @IsNotEmpty()
  @IsInt()
  idUsuario: number;

  @ApiPropertyOptional({
    description: "QRCode da credencial",
    example: "qrcode_credencial_string",
  })
  @IsOptional()
  @IsString()
  qrCode?: string;

  @ApiPropertyOptional({
    description: "Senha/Password da credencial",
    example: "hash_senha_123",
  })
  @IsOptional()
  @IsString()
  psw?: string;
}