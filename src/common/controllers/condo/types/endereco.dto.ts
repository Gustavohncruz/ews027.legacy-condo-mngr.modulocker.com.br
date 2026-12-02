import { IsString, IsNotEmpty, Matches, IsOptional, ValidateNested, IsAscii } from 'class-validator';
import { Type } from 'class-transformer';
import { MlEnderecoInterface } from 'src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface';
import { CidadeDTO } from './cidade.dto';

export class EnderecoDTO implements MlEnderecoInterface {
    @IsOptional()
    idEndereco?: number;

    @IsNotEmpty()
    @IsString()
    @IsAscii({ message:'Logradouro não pode conter acentos ou caracteres especiais.' })
    logradouro: string;

    @IsNotEmpty()
    @IsString()
    numero: string;

    @IsOptional()
    @IsString()
    @IsAscii({ message:'Complemento não pode conter acentos ou caracteres especiais.' })
    complemento?: string;

    @IsNotEmpty()
    @IsString()
    @IsAscii({ message:'Bairro não pode conter acentos ou caracteres especiais.' })
    bairro: string;
    
    @IsNotEmpty({ message: 'O CEP não pode estar vazio.' })
    @IsString()
    @Matches(/^[0-9]{8}$/, { message: 'O CEP deve conter exatamente 8 números, sem traços ou espaços.' })
    cep: string;

    // Linkando com o DTO da Cidade
    @IsNotEmpty()
    @ValidateNested()
    @Type(() => CidadeDTO)
    cidade: CidadeDTO;
}