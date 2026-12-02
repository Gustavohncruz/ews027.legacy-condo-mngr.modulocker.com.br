export interface ResidentUnitValueInterface {
    key: string;
    value: string;
}

export interface ResidentUnitInterface {
    id: string;
    values: ResidentUnitValueInterface[];
}

export interface ResidentInterface {
    id: string;
    name: string;
    phone: string;
    isHandicap: boolean;
    receiveOnlyOnHandiBoxes: boolean;
    isIfoodUser: boolean;
    firebaseToken: string;
    units: ResidentUnitInterface[];
}