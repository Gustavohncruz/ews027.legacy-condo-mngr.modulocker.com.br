import { ApiPropertyOptional } from "@nestjs/swagger";
import { ArrayUnique, IsArray, IsInt, IsOptional, Min } from "class-validator";

export class NormalizeBoxesDto {
    @ApiPropertyOptional({
        description: "Lista opcional de tags de boxes para normalizar. Se omitida ou vazia, normaliza todas do MCM (TAG <> 255).",
        type: [Number],
        example: [1, 2, 5],
    })
    @IsOptional()
    @IsArray()
    @ArrayUnique()
    @IsInt({ each: true })
    @Min(1, { each: true })
    boxes?: number[];
}