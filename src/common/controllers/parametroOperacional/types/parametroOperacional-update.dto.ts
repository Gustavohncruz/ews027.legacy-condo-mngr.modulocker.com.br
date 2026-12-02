import { IsNotEmpty, IsString } from "class-validator";

export class ParametroOperacionalDTO {   
    @IsNotEmpty()
    @IsString()
    chave: string;
    
    @IsNotEmpty()
    @IsString()
    valor: string;
}