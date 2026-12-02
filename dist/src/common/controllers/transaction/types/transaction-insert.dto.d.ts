import { DeliveryFsmState } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types";
import { TransactionInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-insert.interface";
import { userCredentialInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/user-credential.interface";
export declare class TransactionInsertDTO implements TransactionInsertInterface {
    snMcm: string;
    uuidTransaction: string;
    dhStart: Date;
    dhEnd?: Date;
    tag: number;
    status: DeliveryFsmState;
    deliveryPerson: number;
    deliveryMode: number;
    dhValidity?: Date;
    obs?: string;
    users: userCredentialInterface[];
}
