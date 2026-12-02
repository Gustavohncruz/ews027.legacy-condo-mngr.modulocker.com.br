import { ElginCheckoutModeEnum } from "../elgin/elgin-checkout-mode.enum";
export interface GatewayCreateCheckoutInterface {
    device: string;
    value: number;
    mode: ElginCheckoutModeEnum;
    waitingInterval: number;
    txid: string;
}
