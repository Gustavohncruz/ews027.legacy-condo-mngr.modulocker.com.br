export declare class AdminTicketCommand {
    static readonly OPEN_COLUMN = "60";
    static readonly DELIVERY = "61";
    static readonly EMERGENCY_BOX = "65";
    static readonly MANAGER_OPEN = "66";
    static readonly COLLECT = "67";
    static readonly EMERGENCY_TRANSACTION = "0";
    static readonly ADMIN_MENU = "70";
    static readonly ADMIN_COLLECT = "71";
    static readonly ADMIN_APPEND = "72";
    static readonly ADMIN_BOX_RESOLVE = "73";
    static readonly INSPECTION_OPEN = "74";
}
export declare class AdminTicketLabel {
    static readonly MANAGER_OPEN = "ABERTURA SINDICO";
    static readonly EMERGENCY_BOX = "ABERTURA EMERGENCIAL";
    static readonly OPEN_COLUMN = "ABERTURA COLUNA";
}
export declare class AdminTicketValidityKey {
    static readonly MANAGER_OPEN = "VALIDITY OPEN MENU ADMIN";
    static readonly COLLECT = "VALIDITY COLLECT";
    static readonly ADD_ITEM = "VALIDITY ADD ITEM";
    static readonly BOX_RESOLVE = "VALIDITY DOOR COMPLETE OR CANCEL OPERATION";
}
export declare const ADMIN_TICKET_DEVICE: {
    readonly seed: "20374aba07e3df935e0d3128c955551e";
    readonly deviceId: "1373137313";
    readonly userUid: "13f1d90753";
    readonly secretMask: "0900";
    readonly appSeed: "4E5570465541746A3464787344617334";
    readonly phoneUid: "3D37C7996B66";
};
export declare const CAHTA_QRCODE_CONN_ID = "bc:dd:c2:d1:b8:ae";
export declare const ADMIN_TICKET_DOIT_ADDRESS = "01";
export declare const ADMIN_TICKET_MANAGER_PROFILE = 2;
export declare const ADMIN_TICKET_ACCESS_COUNT = 1;
export declare const ADMIN_TICKET_SESSION_TIME = 0;
export declare const ADMIN_TICKET_ALL_DAY_LONG: {
    dayOfWeek: string;
    timeStart: string;
    timeEnd: string;
}[];
