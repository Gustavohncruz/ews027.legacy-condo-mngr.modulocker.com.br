import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { McmParameterInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/mcmParameter/mcmParameter.interface";

export class McmParameterDTO implements McmParameterInterface{
    @IsOptional()
    idMcmParameter?: number;

    @IsOptional()
    idMcm?: number;
        
    @IsNotEmpty()
    @IsString()
    chave: string;
    
    @IsNotEmpty()
    @IsString()
    valor: string;
}