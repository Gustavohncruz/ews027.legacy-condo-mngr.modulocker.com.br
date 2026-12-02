import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { TemplateNodeInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/templateNode/templateNode.interface";

export class TemplateNodeDTO implements TemplateNodeInterface {
    @IsNotEmpty()
    tag: number;
    
    @IsNotEmpty()
    @IsString()
    size: string;
    
    @IsOptional()
    isThermal?: boolean;

    @IsOptional()
    isHandi?: boolean;

    @IsOptional()
    isRegularReservable?: boolean;

    @IsNotEmpty()    
    slot: number;

    @IsNotEmpty()
    graphSlot: number;

    @IsOptional()
    isTamper?: boolean;

    @IsOptional()
    isReserved?: boolean;
}