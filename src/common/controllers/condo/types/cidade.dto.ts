import { IsString, IsNotEmpty, Matches, IsOptional, IsAscii } from 'class-validator';
import { MlCidadeInterface, MlUfInterface } from 'src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface';

export class CidadeDTO implements MlCidadeInterface {
    @IsOptional()
    idCidade?: number;

    @IsNotEmpty()
    @IsString()
    @IsAscii({ message:'Cidade não pode conter acentos ou caracteres especiais.' })
    dsCidade: string;

    @IsOptional()
    @IsString()
    codCidade: string;

    @IsOptional()
    uf: MlUfInterface;
}