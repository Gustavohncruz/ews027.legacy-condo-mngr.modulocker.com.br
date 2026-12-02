import { EfipayPixStatus } from "./efipay-pix-status.enum";


export interface EfipayCheckoutInterface {
    id?: string;
    value?: number;
    interval: number;
    expiresAt: Date;
    txid?: string;
    e2eId?: string;
    pixState?: EfipayPixStatus;
    pixCopiaECola: string;
}