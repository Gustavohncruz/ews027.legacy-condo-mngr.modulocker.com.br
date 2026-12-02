import { MlCidadeInterface, MlUfInterface } from 'src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface';
export declare class CidadeDTO implements MlCidadeInterface {
    idCidade?: number;
    dsCidade: string;
    codCidade: string;
    uf: MlUfInterface;
}
