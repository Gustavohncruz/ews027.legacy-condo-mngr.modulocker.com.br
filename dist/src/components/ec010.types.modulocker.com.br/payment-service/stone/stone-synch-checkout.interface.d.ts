import { CheckoutRequestInterface } from "../checkout/checkout-request.interface";
import { StoneDataInterface } from "./stone-data.interface";
export interface StoneSynchCheckoutInterface extends CheckoutRequestInterface {
    paidAt: Date;
    tefData: StoneDataInterface;
}
