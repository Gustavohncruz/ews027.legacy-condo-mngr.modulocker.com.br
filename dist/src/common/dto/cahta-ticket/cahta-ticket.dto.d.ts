export declare class DailyRestrictionDto {
    dayOfWeek: string;
    timeStart: string;
    timeEnd: string;
}
export declare class GenerateTicketDto {
    connID: string;
    deviceSeed: string;
    ticketUid: string;
    deviceId: string;
    userUid: string;
    magic?: string;
    secretMask: string;
    appSeed: string;
    accessCount: number;
    passwordTimeout: number;
    passwordTryCount: number;
    datetimeStart: string;
    datetimeEnd: string;
    dailyRestriction: DailyRestrictionDto[];
    sessionTime: number;
    phoneUid: string;
    doItAddress: string;
    doItType: string;
    doItContent: string;
    ack: number;
    seq: number;
    timeZone: number;
    pwdHash?: string;
}
export declare class DecodeTicketDto {
    connID: string;
    deviceSeed: string;
    ticket: string;
}
