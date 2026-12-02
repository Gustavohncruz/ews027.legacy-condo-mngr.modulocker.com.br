import { DeliveryFsmState } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types";
import { userCredentialInterface } from "../user/user-credential.interface";

export interface TransactionInsertInterface {
    snMcm: string;
    uuidTransaction: string;
    dhStart: Date;
    dhEnd?: Date;
    tag: number;
    status: DeliveryFsmState;
    deliveryPerson: number;
    deliveryMode: number;    
    dhValidity? : Date;
    obs?: string;
    users: userCredentialInterface[];
}