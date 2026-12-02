import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsBoolean,
    IsInt,
    IsNumber,
    IsOptional,
    IsPositive,
    IsString,
    Max,
    MaxLength,
    Min,
    ValidateNested,
} from 'class-validator';

/**
 * Os limites são os das colunas do Delphi (`MLINSTALL`, `MLOWNER`, `MLMCM`,
 * `MLENDERECO`). Só o que vier no corpo é gravado.
 */

export class CondoAdminCondoUpdateDto {
    @ApiPropertyOptional({ description: 'Código do site (IDSITE)' })
    @IsOptional()
    @IsString()
    @MaxLength(32)
    site?: string;

    @ApiPropertyOptional({ description: 'Nome do condomínio' })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    description?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(100)
    razaoSocial?: string;

    @ApiPropertyOptional({ description: 'Com ou sem pontuação; aceita o CNPJ alfanumérico' })
    @IsOptional()
    @IsString()
    @MaxLength(18)
    cnpj?: string;
}

export class CondoAdminAddressUpdateDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(100)
    street?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(10)
    number?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(30)
    complement?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(40)
    district?: string;

    @ApiPropertyOptional({ description: 'CEP, com ou sem pontuação' })
    @IsOptional()
    @IsString()
    @MaxLength(9)
    zipCode?: string;

    @ApiPropertyOptional({ description: 'Uma das cidades de GET condos/cities' })
    @IsOptional()
    @IsInt()
    cityId?: number;
}

export class CondoAdminModulockerUpdateDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(50)
    description?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(200)
    notes?: string;

    @ApiPropertyOptional({ description: 'Etiqueta do equipamento' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    label?: string;

    @ApiPropertyOptional({ description: 'Validade do ticket CAHTA, em minutos' })
    @IsOptional()
    @IsInt()
    @IsPositive()
    cahtaValidityMinutes?: number;

    @ApiPropertyOptional({ description: 'Aprova sozinho o morador que se cadastra pelo app' })
    @IsOptional()
    @IsBoolean()
    automaticApprove?: boolean;

    @ApiPropertyOptional({ description: 'Permite retirada com o equipamento offline' })
    @IsOptional()
    @IsBoolean()
    offlinePickup?: boolean;

    @ApiPropertyOptional({ description: 'Ignora a marcação de cadeirante dos moradores' })
    @IsOptional()
    @IsBoolean()
    blockHandicap?: boolean;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(-90)
    @Max(90)
    latitude?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(-180)
    @Max(180)
    longitude?: number;

    @ApiPropertyOptional({ type: CondoAdminAddressUpdateDto })
    @IsOptional()
    @ValidateNested()
    @Type(() => CondoAdminAddressUpdateDto)
    address?: CondoAdminAddressUpdateDto;
}
