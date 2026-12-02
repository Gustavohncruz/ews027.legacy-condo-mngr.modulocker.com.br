import { IModulockerSet } from "../modulocker/modulocker-set.interface";

export interface ICondoExchange {
    id: string;
    name: string;
    description: string;
    modulockers: IModulockerSet[];
    ticketInterval: number;
    address: string;
    rememberDeliveryToExpire?: boolean;
    whatsappSubscriber?: boolean;
    hasCorreios: boolean
}
