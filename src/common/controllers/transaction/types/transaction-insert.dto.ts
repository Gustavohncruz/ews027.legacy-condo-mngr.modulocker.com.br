import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";
import { DeliveryFsmState } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types";
import { TransactionInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-insert.interface";
import { userCredentialInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/user-credential.interface";

export class TransactionInsertDTO implements TransactionInsertInterface {
    @ApiPropertyOptional({
        description: "Serial Number Modulocker",
        example: 1,
    })
    @IsNotEmpty()
    @IsString()
    snMcm: string;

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
    @IsNotEmpty()
    @Type(() => Date)
    @IsDate()
    dhStart: Date;

    @ApiPropertyOptional({
        description: "Data do Fim da Transação",
        example: "2026-04-28T11:57:59.000Z",
    })
    @IsOptional()
    @Type(() => Date)
    @IsDate()
    dhEnd?: Date;

    @ApiPropertyOptional({
        description: "Box",
        type: Date,
    })
    @IsNotEmpty()
    @IsInt()
    tag: number;

    @ApiPropertyOptional({
        description: "Status",
        example: 1,
    })
    @IsNotEmpty()
    status: DeliveryFsmState;

    @ApiPropertyOptional({
        description: "Entregador",
        example: 0,
    })
    @IsNotEmpty()
    @IsInt()
    deliveryPerson: number;

    @ApiPropertyOptional({
        description: "Forma de entrega",
        example: 0,
    })
    @IsNotEmpty()
    @IsInt()
    deliveryMode: number;

    @ApiPropertyOptional({
        description: "Validade da Transação",
        example: "2026-04-28T11:57:59.000Z",
    })
    @IsOptional()
    @Type(() => Date)
    @IsDate()
    dhValidity?: Date;

    @IsOptional()
    @IsString()
    obs?: string;

    @ApiPropertyOptional({
        description: "Moradores"
    })
    @IsNotEmpty()
    users: userCredentialInterface[];
}