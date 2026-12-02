import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";
import { DeliveryFsmState } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types";
import { TransactionUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-update.interface";

export class TransactionUpdateDTO implements TransactionUpdateInterface {
  @ApiPropertyOptional({
    description: "UUID Transação",
    example: 1,
  })
  @IsNotEmpty()
  @IsUUID()
  uuidTransaction: string;

  @ApiPropertyOptional({
    description: "Data de Início da Transação",
    example: "2026-04-28T11:57:59.000Z",
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhStart?: Date;

  @ApiPropertyOptional({
    description: "Data do Fim da Transação",
    example: "2026-04-28T11:57:59.000Z",
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhEnd?: Date;

  @ApiPropertyOptional({
    description: "Status",
    example: 1,
  })
  @IsNotEmpty()
  status: DeliveryFsmState;

  @ApiPropertyOptional({
    description: "Validade da Transação",
    example: "2026-04-28T11:57:59.000Z",
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dhValidity? : Date;
}