import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

/** Os limites são os de `MLPARAMETROOPERACIONAL`: `CHAVE` e `VALOR` com 100. */

export class CondoAdminBusinessModelCreateDto {
    @ApiProperty({ description: 'Chave do parâmetro', example: 'TIMETOPICK' })
    @IsString()
    @MaxLength(100)
    key: string;

    @ApiProperty({
        description: 'Valor como o equipamento lê: um valor JSON (1, "texto"); só CONTACTPHONE é texto livre',
        example: '30',
    })
    @IsString()
    @MaxLength(100)
    value: string;
}

export class CondoAdminBusinessModelUpdateDto {
    @ApiProperty({
        description: 'Valor como o equipamento lê: um valor JSON (1, "texto"); só CONTACTPHONE é texto livre',
        example: '30',
    })
    @IsString()
    @MaxLength(100)
    value: string;
}
