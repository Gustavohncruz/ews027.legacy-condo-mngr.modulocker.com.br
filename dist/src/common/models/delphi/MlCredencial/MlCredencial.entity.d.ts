import { MlCredencialInterface } from "./MlCredencial.interface";
export declare class MlCredencial implements MlCredencialInterface {
    idCredencial: number;
    idTransacao: number;
    idUsuario: number;
    qrCode: string;
    psw: string;
}
