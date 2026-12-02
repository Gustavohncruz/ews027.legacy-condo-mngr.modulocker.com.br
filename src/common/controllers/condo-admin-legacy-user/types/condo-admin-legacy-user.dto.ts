import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsArray,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    Min,
    ValidateNested,
} from 'class-validator';

/**
 * Os limites são os das colunas do Delphi (`MLUSUARIO`, `MLCOMPLEMENTO`): acima
 * deles o SQL Server recusa a escrita por truncamento.
 */

export class CondoAdminLegacyUserKindDto {
    @ApiProperty({ description: 'Id do complemento (IDTIPOCOMPLEMENTO), como vem na lista do condomínio' })
    @IsInt()
    kindId: number;

    @ApiProperty({ description: 'Valor: a torre, o apartamento. Vazio deixa o complemento sem valor' })
    @IsString()
    @MaxLength(50)
    value: string;
}

export class CondoAdminLegacyUserDto {
    @ApiProperty({ description: 'Condomínio (IDINSTALL)' })
    @Type(() => Number)
    @IsInt()
    @Min(1)
    condoId: number;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    name: string;

    @ApiProperty({ description: 'Telefone com DDI, só dígitos. Na alteração, tem que ser o telefone gravado', example: '5511999999999' })
    @IsString()
    @MaxLength(30)
    phone: string;

    @ApiPropertyOptional({ type: [CondoAdminLegacyUserKindDto] })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CondoAdminLegacyUserKindDto)
    kinds?: CondoAdminLegacyUserKindDto[];
}
