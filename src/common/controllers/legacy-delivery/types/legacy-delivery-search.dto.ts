import { Type } from 'class-transformer';
import {
    Allow,
    IsArray,
    IsIn,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Min,
    ValidateNested,
} from 'class-validator';
import { LegacyFilterOperator } from 'src/common/services/delphi/legacy-filter/legacy-filter';

/**
 * O corpo da busca é o mesmo do `POST /delivery/search` do ews006, campo a
 * campo. A tela é uma só; o que muda é a base que responde.
 *
 * A validação aqui é **de forma** — que `filters` é uma lista de triplas, que
 * `limit` é inteiro. A validação **semântica** (o atributo existe? o operador
 * vale para ele? o valor é do tipo certo?) é do catálogo da listagem, e sai
 * como 400 com a mensagem que diz o que era aceito.
 */
export class LegacyFilterClauseDto {
    @IsString()
    attribute: string;

    @IsIn(['eq', 'in', 'gte', 'lte', 'gt', 'lt', 'between', 'like'])
    operator: LegacyFilterOperator;

    @Allow()
    value: unknown;
}

export class LegacySearchOrderDto {
    @IsString()
    attribute: string;

    @IsOptional()
    @IsIn(['asc', 'desc'])
    direction?: 'asc' | 'desc';
}

export class LegacyDeliverySearchDto {
    @IsOptional()
    @IsString()
    query?: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => LegacyFilterClauseDto)
    filters?: LegacyFilterClauseDto[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => LegacyFilterClauseDto)
    not?: LegacyFilterClauseDto[];

    @IsOptional()
    @ValidateNested()
    @Type(() => LegacySearchOrderDto)
    order?: LegacySearchOrderDto;

    @IsOptional()
    @IsInt()
    @Min(0)
    limit?: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    offset?: number;
}

/** O corpo das ações. A caixa não vem daqui: sai da própria encomenda. */
export class LegacyDeliveryActionDto {
    /** Observação que acompanha a renovação, como no `PUT transaction/renew`. */
    @IsOptional()
    @IsString()
    notes?: string;
}

/** O corpo do envio do QR de retirada com extensão de prazo por WhatsApp. */
export class LegacyDeliveryPickupExtendedWhatsappDto {
    @IsNotEmpty()
    @IsString()
    phone: string;

    @IsNotEmpty()
    @IsString()
    name: string;
}
