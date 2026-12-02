import { MlEnderecoInterface } from 'src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface';
import { CidadeDTO } from './cidade.dto';
export declare class EnderecoDTO implements MlEnderecoInterface {
    idEndereco?: number;
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cep: string;
    cidade: CidadeDTO;
}
