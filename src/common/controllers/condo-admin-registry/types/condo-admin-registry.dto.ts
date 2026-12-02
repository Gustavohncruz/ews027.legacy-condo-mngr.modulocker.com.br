import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    ArrayNotEmpty,
    IsArray,
    IsBoolean,
    IsInt,
    IsOptional,
    IsString,
    ValidateIf,
    ValidateNested,
} from 'class-validator';

/**
 * Os corpos da manutenção do cadastro legado. A validação aqui é de forma; o
 * domínio (tamanho da coluna, referência que existe, valor da lista do form) é
 * do service, e volta como 422 com o motivo.
 */

export class RegistryOwnerDto {
    @ApiPropertyOptional() @IsOptional() @IsString() razaoSocial?: string;
    @ApiPropertyOptional({ description: 'Só os dígitos são gravados' }) @IsOptional() @IsString() cnpj?: string;
}

export class RegistryAddressDto {
    @ApiPropertyOptional() @IsOptional() @IsString() street?: string;
    @ApiPropertyOptional() @IsOptional() @IsString() number?: string;
    @ApiPropertyOptional() @IsOptional() @IsString() district?: string;
    @ApiPropertyOptional() @IsOptional() @IsString() zipCode?: string;
    @ApiPropertyOptional({ description: 'Do catálogo cities' }) @IsOptional() @IsInt() cityId?: number;
}

export class RegistryComplementTypeDto {
    @ApiProperty({ description: 'Do catálogo complement-types' }) @IsInt() typeId: number;
}

export class RegistryComplementTypeReplaceDto {
    @ApiProperty({ description: 'Do catálogo complement-types' }) @IsInt() newTypeId: number;
}

export class RegistryComplementTypeOrderDto {
    @ApiProperty({ type: [Number], description: 'Todos os tipos do modulocker, na ordem nova' })
    @IsArray() @ArrayNotEmpty() @IsInt({ each: true }) typeIds: number[];
}

export class RegistryModulockerDto {
    @ApiPropertyOptional() @IsOptional() @IsString() site?: string;
    @ApiPropertyOptional() @IsOptional() @IsString() condoDescription?: string;
    @ApiPropertyOptional({ nullable: true, description: 'null remove o integrador' })
    @IsOptional() @ValidateIf((_, value) => value !== null) @IsInt() integratorId?: number | null;
    @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
    @ApiPropertyOptional({ description: 'Do catálogo statuses' }) @IsOptional() @IsInt() statusId?: number;
    @ApiPropertyOptional() @IsOptional() @IsBoolean() automaticApprove?: boolean;
    @ApiPropertyOptional() @IsOptional() @IsString() serialNumber?: string;
    @ApiPropertyOptional() @IsOptional() @IsString() ip?: string;
    @ApiPropertyOptional() @IsOptional() @IsInt() cahtaValidityMinutes?: number;
    @ApiPropertyOptional({ description: 'Do catálogo partners' }) @IsOptional() @IsInt() partnerId?: number;
    @ApiPropertyOptional({ description: 'Do catálogo modalities' }) @IsOptional() @IsInt() modalityId?: number;
    @ApiPropertyOptional({ description: 'Do catálogo contract-types' }) @IsOptional() @IsInt() contractTypeId?: number;
    @ApiPropertyOptional({ description: 'Do catálogo concierge-types' }) @IsOptional() @IsInt() conciergeTypeId?: number;
    @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
    @ApiPropertyOptional() @IsOptional() @IsBoolean() blockHandicap?: boolean;
    @ApiPropertyOptional({ description: 'Do catálogo protobuffers' }) @IsOptional() @IsInt() protobufferId?: number;
}

export class RegistryDeliverySettingsDto {
    @ApiPropertyOptional({ description: 'Do catálogo deliverers' }) @IsOptional() @IsInt() deliverer?: number;
    @ApiPropertyOptional({ description: 'Do catálogo siren-modes' }) @IsOptional() @IsInt() sirenMode?: number;
    @ApiPropertyOptional({ description: 'Do catálogo regular-delivery-modes' }) @IsOptional() @IsInt() regularDeliveryMode?: number;
    @ApiPropertyOptional() @IsOptional() @IsBoolean() viewQrCode?: boolean;
}

export class RegistryModuleDto {
    @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
    @ApiPropertyOptional() @IsOptional() @IsInt() bridgeAddr?: number;
}

export class RegistryBoxDto {
    @ApiPropertyOptional({ description: 'Do catálogo box-parameters; sem ele, valem as flags' })
    @IsOptional() @IsInt() parameterId?: number;
    @ApiPropertyOptional() @IsOptional() @IsBoolean() handicap?: boolean;
    @ApiPropertyOptional() @IsOptional() @IsBoolean() reserved?: boolean;
    @ApiPropertyOptional() @IsOptional() @IsBoolean() thermal?: boolean;
}

export class RegistryBoxItemDto extends RegistryBoxDto {
    @ApiProperty() @IsInt() tag: number;
}

export class RegistryBoxesDto {
    @ApiProperty({ type: [RegistryBoxItemDto] })
    @IsArray() @ArrayNotEmpty() @ValidateNested({ each: true }) @Type(() => RegistryBoxItemDto)
    boxes: RegistryBoxItemDto[];
}

export class RegistryParameterDto {
    @ApiProperty() @IsString() value: string;
}

export class RegistryNewModuleDto {
    @ApiProperty({ description: 'Do catálogo templates' }) @IsInt() templateId: number;
    @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
    @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
    @ApiPropertyOptional({ description: 'Ordem e endereço do bridge; sem ela, a seguinte à dos armários' })
    @IsOptional() @IsInt() order?: number;
}

export class RegistryNewAddressDto {
    @ApiProperty() @IsString() street: string;
    @ApiProperty() @IsString() number: string;
    @ApiProperty() @IsString() district: string;
    @ApiProperty({ description: 'Só os dígitos são gravados' }) @IsString() zipCode: string;
    @ApiProperty({ description: 'Do catálogo cities' }) @IsInt() cityId: number;
}

export class RegistryNewModulockerDto {
    @ApiProperty() @IsString() razaoSocial: string;
    @ApiPropertyOptional({ description: 'Só os dígitos são gravados' }) @IsOptional() @IsString() cnpj?: string;
    @ApiProperty({ type: RegistryNewAddressDto })
    @ValidateNested() @Type(() => RegistryNewAddressDto) address: RegistryNewAddressDto;
    @ApiPropertyOptional({ description: 'Sem ele, as iniciais da razão social e a data, como o MCMManut' })
    @IsOptional() @IsString() site?: string;
    @ApiPropertyOptional({ description: 'Do catálogo integrators' }) @IsOptional() @IsInt() integratorId?: number;
    @ApiPropertyOptional({ description: 'Sem ela, a razão social sem acento' }) @IsOptional() @IsString() description?: string;
    @ApiPropertyOptional({ description: 'Padrão 1440' }) @IsOptional() @IsInt() cahtaValidityMinutes?: number;
    @ApiPropertyOptional({ description: 'Padrão 127.0.0.1, como o MCMManut' }) @IsOptional() @IsString() ip?: string;
    @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
    @ApiPropertyOptional({ description: 'Do catálogo statuses; padrão 0' }) @IsOptional() @IsInt() statusId?: number;
    @ApiPropertyOptional({ description: 'Padrão true' }) @IsOptional() @IsBoolean() automaticApprove?: boolean;
    @ApiPropertyOptional({ description: 'Do catálogo partners; padrão 1' }) @IsOptional() @IsInt() partnerId?: number;
    @ApiPropertyOptional({ description: 'Do catálogo modalities; padrão 1' }) @IsOptional() @IsInt() modalityId?: number;
    @ApiPropertyOptional({ description: 'Do catálogo contract-types; padrão 1' }) @IsOptional() @IsInt() contractTypeId?: number;
    @ApiPropertyOptional({ description: 'Do catálogo concierge-types; padrão 1' }) @IsOptional() @IsInt() conciergeTypeId?: number;
    @ApiPropertyOptional({ description: 'Padrão false' }) @IsOptional() @IsBoolean() blockHandicap?: boolean;
    @ApiPropertyOptional({ description: 'Do catálogo protobuffers; padrão 0' }) @IsOptional() @IsInt() protobufferId?: number;
    @ApiPropertyOptional({ type: [Number], description: 'Do catálogo complement-types, na ordem' })
    @IsOptional() @IsArray() @IsInt({ each: true }) complementTypeIds?: number[];
    @ApiProperty({ type: [RegistryNewModuleDto], description: 'Ao menos um armário' })
    @IsArray() @ArrayNotEmpty() @ValidateNested({ each: true }) @Type(() => RegistryNewModuleDto)
    modules: RegistryNewModuleDto[];
}
