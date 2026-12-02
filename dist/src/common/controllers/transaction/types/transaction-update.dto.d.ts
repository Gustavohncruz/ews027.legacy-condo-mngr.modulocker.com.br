import { DeliveryFsmState } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types";
import { TransactionUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-update.interface";
export declare class TransactionUpdateDTO implements TransactionUpdateInterface {
    uuidTransaction: string;
    dhStart?: Date;
    dhEnd?: Date;
    status: DeliveryFsmState;
    dhValidity?: Date;
}
