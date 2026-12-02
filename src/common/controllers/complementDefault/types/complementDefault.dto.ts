import { IsNotEmpty, IsString } from "class-validator";
import { ComplementDefaultInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/complementDefault/complementDefault.interface";

export class ComplementDefaultDTO implements ComplementDefaultInterface{
    @IsNotEmpty()
    @IsString()
    uuidTipoComplemento: string;
        
    @IsNotEmpty()
    @IsString()
    vlcomplemento: string;
}