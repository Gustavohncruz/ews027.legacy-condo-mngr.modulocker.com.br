export interface ResidenCreatetUnitValueInterface {
    kindId: string;
    value: string;
}

export interface ResidentCondosInterface {
    condoId: string;
    status: number;
    units: ResidenCreatetUnitValueInterface[];
}

export interface ResidentCreateReqInterface {
    id: string;
    name: string;
    phone: string;
    firebaseToken: string;
    guid: string;
    isHandicap?: boolean;
    receiveOnlyOnHandiBoxes?: boolean;
    appVersion?: string;
    appOS?: string;
    condos: ResidentCondosInterface[];
}
