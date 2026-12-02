import { MlIntegradorInterface } from "./MlIntegrador.interface";
export declare class MlIntegrador implements MlIntegradorInterface {
    idIntegrador: number;
    nmIntegrador: string;
    telefone?: string;
    email?: string;
    contato?: string;
    obs?: string;
    uuIdIntegrador?: string;
    serialize(): this;
}
