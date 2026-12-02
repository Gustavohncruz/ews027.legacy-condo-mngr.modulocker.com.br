import { ModulockerMode } from "./modulocker-set.interface";

export interface IMlDeviceCreateFromTemplate {
    id?: string;
    description: string;
    ownerId: string;
    condoId: string;
    templateId: string;
    mode: ModulockerMode;
}