import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    ArrayNotEmpty,
    IsArray,
    IsBoolean,
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    ValidateNested,
} from 'class-validator';

/**
 * Os limites são os das colunas do Delphi (`MLUSUARIO`, `MLCOMPLEMENTO`): acima
 * deles o SQL Server recusa a escrita por truncamento, e a resposta viraria um
 * 500 no lugar de dizer qual campo passou do tamanho.
 */

export class CondoAdminUserInviteDto {
    @ApiProperty({ description: 'Telefone com DDI, só dígitos', example: '5511999999999' })
    @IsString()
    @MaxLength(30)
    phone: string;

    @ApiProperty({ description: 'Modulockers em que o morador entra; o primeiro é o que define o síndico', type: [String] })
    @IsArray()
    @ArrayNotEmpty()
    @IsString({ each: true })
    modulockerIds: string[];
}

export class CondoAdminUserComplementDto {
    @ApiProperty({ description: 'Id do complemento, como vem no detalhe do usuário' })
    @IsString()
    id: string;

    @ApiProperty({ description: 'Valor: a torre, o apartamento' })
    @IsString()
    @MaxLength(50)
    value: string;
}

/** Só o que vier no corpo é gravado. */
export class CondoAdminUserUpdateDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(200)
    name?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(14)
    cpf?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsEmail()
    @MaxLength(100)
    email?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(50)
    nickname?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(300)
    notes?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isHandicap?: boolean;

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    receiveInCommonBoxes?: boolean;

    @ApiPropertyOptional({ type: [CondoAdminUserComplementDto] })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CondoAdminUserComplementDto)
    complements?: CondoAdminUserComplementDto[];
}

export class CondoAdminUserBlockDto {
    @ApiProperty({ description: 'Condomínio (UUIDINSTALL, o id do condomínio no ews034) em que o morador está' })
    @IsString()
    @IsNotEmpty()
    condoId: string;
}

export class CondoAdminUserPendingQueryDto {
    @ApiProperty({ description: 'Condomínio (UUIDINSTALL, o id do condomínio no ews034)' })
    @IsString()
    @IsNotEmpty()
    condoId: string;
}

export class CondoAdminUserPendingDecideDto {
    @ApiProperty({ description: 'Condomínio (UUIDINSTALL, o id do condomínio no ews034)' })
    @IsString()
    @IsNotEmpty()
    condoId: string;

    @ApiProperty({ description: 'Id do morador, como vem na lista de pendentes' })
    @IsString()
    @IsNotEmpty()
    userId: string;

    @ApiProperty({ description: 'true aprova; false recusa e apaga o morador do legado' })
    @IsBoolean()
    approve: boolean;
}
