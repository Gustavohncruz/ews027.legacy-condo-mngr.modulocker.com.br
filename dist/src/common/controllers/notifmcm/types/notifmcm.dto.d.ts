import { NotifMcmInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/notifMcm/notifMcm-insert.interface";
export declare class NotifMcmInsertDTO implements NotifMcmInsertInterface {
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
