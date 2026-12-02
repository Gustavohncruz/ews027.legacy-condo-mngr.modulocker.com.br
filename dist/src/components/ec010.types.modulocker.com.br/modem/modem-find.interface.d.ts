export interface ModemFindBySerialRequestInterface {
    serialNumber: string;
}
export interface ModemFindBySerialResultInterface {
    id: string;
    serialNumber: string;
    description: string;
    model: string;
    fsmState: string;
}
