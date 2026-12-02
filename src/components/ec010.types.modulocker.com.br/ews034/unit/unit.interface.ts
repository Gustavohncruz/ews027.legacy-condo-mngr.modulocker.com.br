export interface UnitResidentInterface {
    id: string;
    name: string;
    phone: string;
    isHandicap: boolean;
    receiveOnlyOnHandiBoxes: boolean;
    isIfoodUser: boolean;
    firebaseToken: string;
}

export interface UnitValueInterface {
    key: string;
    value: string;
}

export interface UnitInterface {
    id: string;
    values: UnitValueInterface[];
    residents: UnitResidentInterface[];
}