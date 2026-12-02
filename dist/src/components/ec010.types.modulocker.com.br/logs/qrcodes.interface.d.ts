import { IBaseEntity } from "src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity";
import { QrCodeState, ServiceQrCodeTypes } from "src/components/ec010.types.modulocker.com.br/service-qrcodes/service-qrcodes.interface";
export interface IQrCodeLog extends IBaseEntity {
    type: ServiceQrCodeTypes | string;
    box?: number;
    qrcode: string;
    sendState?: QrCodeState | string;
    receiverName: string;
    receiverProfileName: string;
    receiverPhone: string;
    createByName: string;
    createdByProfile: string;
    modulockerId: string;
    modulockerDescription: string;
    condoId: string;
    condoName: string;
}
