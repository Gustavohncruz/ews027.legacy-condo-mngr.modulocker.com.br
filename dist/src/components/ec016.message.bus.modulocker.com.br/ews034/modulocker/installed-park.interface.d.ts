export interface InstalledParkResult {
    serials: string[];
    modulockers?: InstalledModulocker[];
    inactiveSerials?: string[];
}
export interface InstalledModulocker {
    serialNumber: string;
    modulockerId: string;
    modulockerIdx: number;
    condoId: string;
}
