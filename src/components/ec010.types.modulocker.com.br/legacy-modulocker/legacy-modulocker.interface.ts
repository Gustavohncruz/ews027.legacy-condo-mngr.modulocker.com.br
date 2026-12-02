import { LegacyCondoInfoInterface } from "src/components/ec016.message.bus.modulocker.com.br/legacy-condo/types/legacy-condo.types";
import { MlEnderecoInterface } from "./ml-endereco/ml-endereco.interface";

export interface LegacyModulockerInterface {    
    idMcm: number;
    snMcm: string;
    installationDate: Date;
    activationDate: Date;
    uninstallationDate: Date;
    uid: string;
    seed: string;
    descriptionMcm: string;
    observation: string;
    connectionId: string;
    latitude: number;
    longitude: number;
    ipAddress: string;
    stateMcm: number;
    enableOfflinePickup: number;
    validityMinutes: number;
    uuidMcm: string;
    automaticApproval: number;
    isUpgraded: number;
    labelMcm: string;
    isBrokerModulocker: number;
    communicationTechnology: number;
    tabletVersion: string;
    wheelchairBlockFlag: number;
    endereco: MlEnderecoInterface;

    condo?: LegacyCondoInfoInterface;

    throubleSince?: Date;
    eventsCount?: number;
}

export interface LegacyModulockerRequestDTO {
    serialNumber: string;
}

export interface ListLegacyModulockerRequestDTO {
    serialNumbers: string[];
}

export interface LegacyKeepaliveResponse {
    TICKET: string;
    nextKeepalive?: Date;
}

export interface MLegacyCondoInfo {
    id: string;    
    description: string;
    observation?: string;    
    enableOfflinePickup?: number;
    validityMinutes?: number;
    isBrokerModulocker?: number;    
}