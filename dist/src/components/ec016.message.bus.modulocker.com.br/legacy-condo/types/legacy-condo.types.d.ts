export declare class LegacyCondoFilter {
    where: any;
    limit: number;
    offset: number;
    order?: any;
}
export interface LegacyCondoInfoInterface {
    site: string;
    id: string;
    description: string;
    validityMinutes?: number;
}
export interface LegacyCondoModulockerInfo {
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
    throubleSince?: Date;
    eventsCount?: number;
    condo?: LegacyCondoInfoInterface;
}
