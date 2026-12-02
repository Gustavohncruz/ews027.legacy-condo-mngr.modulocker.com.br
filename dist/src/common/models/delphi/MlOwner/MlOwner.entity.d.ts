import { MlOwnerInterface } from "./MlOwner.interface";
import { MlEnderecoModel } from "../MlEndereco/MlEndereco.entity";
export declare class MlOwner implements MlOwnerInterface {
    idOwner: number;
    razaoSocial: string;
    cnpj: string;
    idEndereco: number;
    endereco: MlEnderecoModel;
    serialize(): this;
}
