export declare enum DoItType {
    DoitFactory = 0,
    DoitSettings = 1,
    DoitGvOpenDoorByUser = 3,
    DoitGvAdminAccess = 4
}
export interface DoitFactoryInterface {
    serialNumber: string;
    modulocker: string;
    modulockerAuth: string;
    rabbitPwd: string;
    aesKey: number[];
    aesIv: number[];
    hashSecret: number[];
}
export interface DoitSettingsInterface {
    apiPathServers: string;
    m2mUrlBase: string;
}
export interface DoitGvOpenDoorByUseInterface {
    localId: string;
    code: string;
    password: string;
    box: number;
    size: string;
    currentToken: string;
}
export interface DoitGvAdminAccessInterface {
    adminToken: string;
}
