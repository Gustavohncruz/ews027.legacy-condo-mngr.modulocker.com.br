export interface NotifMcmInsertInterface {
    idMcm: number;
    dtNotif: Date;
    tpNotif: number;
    tgNotif: number;
    cdNotif: number;
    tag?: number;
    msg?: string;
    argNotif?: number;
    obj?: string;
}
