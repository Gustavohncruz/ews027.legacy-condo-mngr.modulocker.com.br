import { ModulockerBoxSize } from "../modulocker/modulocker-box.interface";

export enum DoitCommandType {
    DoitFactory = 0,
    DoitSettings = 1,
    DoitGvOpenDoorByUser = 3,
    DoitGvAdminAccess = 4,
}

export interface IDoitPayload {
    command: string;        
}

export interface IDoitTransaction extends IDoitPayload {
    localId: string;
    code: string;
    password: string;
    box: number;
    size: ModulockerBoxSize|string;
    expiresAt: Date;
    pickedBy: string;
    userId: string;
    name?: string;
    phone?: string;
    currentToken: string;
}

export interface IDoitCorreiosSign extends IDoitPayload {
    condoMngrId: string;
    condoMnrgName: string;
}

export interface RequestCredentialQRCode {
    modid: string;
    expires_at: Date;
    doit: IDoitPayload | IDoitTransaction | IDoitCorreiosSign;
    credential_key: string;
    credential_iv: string;
    hash_secret: string;
}