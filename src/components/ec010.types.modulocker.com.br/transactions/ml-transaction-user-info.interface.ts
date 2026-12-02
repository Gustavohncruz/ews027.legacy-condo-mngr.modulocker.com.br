export interface IUnitKindValueInfo {
    order: number;
    kind: string;
    value: string;
}

export interface IUnitInfo {
    unitId: string;    
    description: string;
    kinds: IUnitKindValueInfo[];
}

export interface IResidentInfo {
    transactionId: string;
    name: string;
    phone: string;
    isHandi: boolean;
    receiveOnRegularBoxes: boolean;    
    condoId?: string;
    condoName?: string;
    receiveWhatsapp?: boolean;
    expiresInternal: number;
}
