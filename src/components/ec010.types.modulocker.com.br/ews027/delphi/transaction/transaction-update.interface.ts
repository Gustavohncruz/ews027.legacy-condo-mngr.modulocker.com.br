import { DeliveryFsmState } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types";

export interface TransactionUpdateInterface {
    uuidTransaction: string;
    dhStart?: Date;
    dhEnd?: Date;
    status: DeliveryFsmState;    
    dhValidity? : Date;
}