import { ElginCheckoutModeEnum } from "src/components/ec010.types.modulocker.com.br/payment-gateway/elgin/elgin-checkout-mode.enum";
import { ElginCheckoutStatusEnum } from "src/components/ec010.types.modulocker.com.br/payment-gateway/elgin/elgin-checkout-status.enum";

export interface ElginCheckoutStepInterface {
    device: string;
    txid: string;
    value: number;
    mode: ElginCheckoutModeEnum;
    status: ElginCheckoutStatusEnum;
    step: any;
    args: any;
    timestamp: Date;
}