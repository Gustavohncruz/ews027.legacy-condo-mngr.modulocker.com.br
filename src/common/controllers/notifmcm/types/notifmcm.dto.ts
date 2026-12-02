import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { NotifMcmInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/notifMcm/notifMcm-insert.interface";
 
export class NotifMcmInsertDTO implements NotifMcmInsertInterface {
    
    @ApiProperty({
        description: "ID do Modulocker",
        example: "1060",
    })
    @IsNotEmpty()
    @IsInt()
    idMcm: number;

    @ApiPropertyOptional({
        description: "Data da Notificação",
        example: "12345678901",
    })
    @IsOptional()
    @Type(() => Date)
    @IsDate()
    dtNotif: Date;

    @ApiProperty({
        description: "ID do Modulocker",
        example: "1060",
    })
    @IsNotEmpty()
    @IsInt()
    tpNotif: number;

    @ApiProperty({
        description: "ID do Modulocker",
        example: "1060",
    })
    @IsNotEmpty()
    @IsInt()
    tgNotif: number;

    @ApiProperty({
        description: "ID do Modulocker",
        example: "1060",
    })
    @IsNotEmpty()
    @IsInt()
    cdNotif: number;
    
    @ApiProperty({
        description: "ID do Modulocker",
        example: "1060",
    })
    @IsOptional()
    @IsInt()
    tag?: number;

    @ApiProperty({
        description: "ID do Modulocker",
        example: "1060",
    })
    @IsOptional()
    @IsString()
    msg?: string;

    @ApiProperty({
        description: "ID do Modulocker",
        example: "1060",
    })
    @IsOptional()
    @IsInt()
    argNotif?: number;

    @ApiProperty({
        description: "ID do Modulocker",
        example: "1060",
    })
    @IsOptional()
    @IsString()
    obj?: string;
}