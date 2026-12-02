import { MlCidadeInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface";
import { MlUfModel } from "./MlUf.entity";
export declare class MlCidadeModel implements MlCidadeInterface {
    idCidade: number;
    dsCidade: string;
    codCidade: string;
    idFusoHorario: number;
    uf: MlUfModel;
}
