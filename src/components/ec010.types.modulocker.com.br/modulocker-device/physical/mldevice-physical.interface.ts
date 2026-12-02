export enum MlBoxSize {
    C  = 'C',
    P  = 'P',
    M  = 'M',
    G  = 'G',
    GG = 'GG',
    XG = 'XG'
}

export interface IMlDeviceBox {
    tag: number;    
    size: MlBoxSize;
    enrolled: boolean;
    isTamper: boolean;
    isThermal: boolean;
    uniqueId: string;
    serialNumber: string;
    firmware: string;
    slot: number;        
}

export interface IMlDeviceModule {
    boxes: IMlDeviceBox[];
    enrolled: boolean;
    address: number;
    offset: number;
}   

export interface IMlSetting {
    key: string;
    value: string;    
    type: 'INTEGER'|'STRING'|'ENUM'
    enumValues?: string[];
    defaultValue?: string;
}

export interface IMlDeviceSet {
    boxes: IMlDeviceBox[];
    offset: number;
    modules: IMlDeviceModule[];
    info: {
        name: string;
        serialNumber: string;
        id: string;
        contactInfoMessage: string;
    },
    access: {
        users: {
            name: string;
            phone: string;
            code: string;
        }[];
    }
    settings: IMlSetting[];
}