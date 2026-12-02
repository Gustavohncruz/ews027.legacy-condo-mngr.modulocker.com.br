import { AppQrCodeResolveResult } from "src/components/ec016.message.bus.modulocker.com.br/ews027/modulocker/qrcode.interface";
export declare class QrCodeNotMineError extends Error {
}
export declare class AppBffQrCodeService {
    private readonly logger;
    private static readonly IV_LENGTH;
    private static readonly FOREIGN_MARK;
    resolve(ticket: string): AppQrCodeResolveResult;
    private readIdMcm;
}
