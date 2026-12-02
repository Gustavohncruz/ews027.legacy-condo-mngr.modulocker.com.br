export declare enum AppBffUserLookup {
    Phone = "phone",
    Email = "email",
    Id = "id"
}
export interface AppBffUserReadRequest {
    lookup: AppBffUserLookup;
    value: string;
}
export interface AppBffComplement {
    id: string;
    kindId: string;
    kindUuid: string;
    kindLabel: string;
    value: string;
    order: number;
    siteId?: string;
}
export interface AppBffCondo {
    modulockerId: string;
    modulockerDescription: string;
    siteId: string;
    siteDescription: string;
    street: string;
    number: string;
    district: string;
    zipCode: string;
    city: string;
    state: string;
    isManager: boolean;
    isCourier: boolean;
    courierMode?: number;
    membership: AppBffMembership;
    status?: number;
    addressId?: string;
    complements: AppBffComplement[];
}
export declare enum AppBffMembership {
    Active = "active",
    Pending = "pending"
}
export interface AppBffUser {
    id: string;
    name: string;
    phone: string;
    pushToken: string;
    deviceKey: string;
    operatingSystem: string;
    appVersion: string;
    hasAccessibility: boolean;
    receiveOnRegularBoxes: boolean;
    notifyWhatsapp: boolean;
    notes: string;
    appStatus?: number;
    accountStatus?: number;
    managerPassword?: string;
    condos: AppBffCondo[];
}
export interface AppBffDeliveryReadRequest {
    userId: string;
    requesterId?: string;
}
export interface AppBffDelivery {
    id: string;
    ticket: string;
    password: string;
    modulockerDescription: string;
    box: string;
    boxSize: string;
    status: string;
    kind: string;
    complements: string;
    usedBy: string;
    notes: string;
    createdAt: string;
    updatedAt: string;
    expiresAt: string;
    legacyId?: string;
}
export interface AppBffDeliveryStatusRequest {
    deliveryIds: string[];
    requesterId?: string;
}
export interface AppBffDeliveryStatus {
    id: string;
    status: string;
    usedBy: string;
}
export interface AppBffSiteDeliveryFilter {
    status: number[];
    modulockerIds: string[];
    boxSizes: string[];
    search: string;
}
export type AppBffComplementStyle = 'inline' | 'labelled-lines';
export interface AppBffSiteDeliveryReadRequest {
    siteId: string;
    userId?: string;
    requesterId?: string;
    filter?: AppBffSiteDeliveryFilter;
    complementStyle?: AppBffComplementStyle;
    skipWithoutPassword?: boolean;
}
export interface AppBffSiteDelivery extends AppBffDelivery {
    modulockerId: string;
    recipientName: string;
    recipientDeviceKey: string;
}
export interface AppBffDeliveryRenewRequest {
    deliveryId: string;
    notes: string;
}
export interface AppBffDeliveryRenewResult {
    deliveryId: string;
    notes: string;
    expiresAt: string;
}
export interface AppManagerTicketRequest {
    idMcm: number;
    idUsuario: number;
}
export interface AppManagerTicketResult {
    ticket: string;
}
export interface AppManagerAccessRequest {
    idUsuario: number;
}
export interface AppManagerAccessRow {
    idUsuario: number;
    idMcm: number;
    weekday: number;
    start: string;
    end: string;
    gmt: number;
}
export interface AppBffAlertReadRequest {
    userId: string;
}
export interface AppBffAlert {
    id: string;
    date?: string;
    ref?: string;
    kind: string;
    title: string;
    body: string;
    deliveryId: string;
    modulockerDescription: string;
    box: string;
    createdAt: string;
}
export interface AppBffRecipientSearchRequest {
    siteIds: string[];
    search: string;
    appStatus: string[];
    offset: number;
    quantity: number;
}
export interface AppBffRecipient {
    id: string;
    residentIdx?: number;
    mlUsuarioIdx?: number | null;
    name: string;
    phone: string;
    deliveryCount: number;
    appStatus: number;
    complements: AppBffComplement[];
    sites: AppBffRecipientSite[];
}
export interface AppBffRecipientSite {
    siteId: string;
    siteDescription: string;
    modulockers: AppBffRecipientModulocker[];
}
export interface AppBffRecipientModulocker {
    modulockerId: string;
    modulockerDescription: string;
    addressId: string;
    street: string;
    number: string;
    district: string;
    zipCode: string;
    city: string;
    state: string;
    membership: AppBffMembership;
    status?: number;
}
export interface AppBffRecipientSearchResult {
    total: number;
    recipients: AppBffRecipient[];
}
export interface AppBffNotificationReadRequest {
    notificationId: string;
}
export declare enum AppBffAppPlatform {
    Ios = "ios",
    Android = "android"
}
export interface AppBffAppVersionReadRequest {
    platform: AppBffAppPlatform;
}
export interface AppBffAppVersion {
    buildNumber: string;
    updateRequired: boolean;
}
export interface AppBffUserVersionSaveRequest {
    userId: string;
    version: string;
}
export interface AppBffWppNotificationSaveRequest {
    userId: string;
    notify: boolean;
}
export interface AppBffUserBlockSaveRequest {
    userId: string;
    blocked: boolean;
    decidedBy?: string;
    adminVerified?: boolean;
}
export interface AppBffManagerCheckRequest {
    userId: string;
}
export interface AppBffManagerCheckResult {
    active: boolean;
}
export interface AppBffPendingListRequest {
    siteId: string;
}
export interface AppBffPendingAuthorization {
    userId: string;
    mcmRef: string;
    name: string;
    phone: string;
    complement: string;
    mcmName: string;
    residentIdx?: number;
    mlUsuarioIdx?: number;
}
export interface AppBffPendingDecideRequest {
    items: {
        userId: string;
        mcmRef: string;
    }[];
    approved: boolean;
    decidedBy?: string;
}
export interface AppBffManagerPasswordRequest {
    userId: string;
}
export interface AppBffManagerPasswordSaveRequest {
    userId: string;
    password: string;
}
export interface AppBffManagerLoginRequest {
    userId: string;
    password: string;
}
export interface AppBffManagerLoginResult {
    userId: string;
    mcmIds: number[];
}
export interface AppBffCancelDeliveryRequest {
    transactionId: string;
    requesterId: string;
}
export interface AppBffAdminOpenBoxRequest {
    modulockerRef: string;
    phone: string;
}
export interface AppBffAdminTicketResult {
    ticket: string;
    descr: string;
}
export interface AppBffDeliveryTicketRequest {
    deliveryId: string;
    adminId: string;
    phone: string;
    reason?: string;
}
export interface AppBffDeliveryActionRequest {
    deliveryId: string;
    adminId: string;
    phone: string;
    reason?: string;
}
export interface AppBffDeliveryActionResult {
    success: boolean;
    errorMessage?: string;
    expiresAt?: string;
}
export interface AppBffLegacyOpenBoxRequest {
    idMcm: number;
    idUsuario: number;
}
export interface AppBffLegacyDeliveryTicketRequest {
    idTransacao: number;
    idUsuario: number;
    tag: number;
}
export interface AppBffAgentByPhoneRequest {
    phone: string;
}
export interface AppBffAgentResult {
    adminId: string;
    phone: string;
    managedCondoIds?: string[];
}
export interface AppBffManagerDevicesRequest {
    condoId: string;
}
export interface AppBffManagerDevice {
    residentId: string;
    phone: string;
    firebaseToken: string;
}
export interface AppBffResolveDeliveryRequest {
    transactionId: string;
    command: number;
    requesterId: string;
}
export interface AppBffAppPermissionGrantRequest {
    name: string;
    phone: string;
    installRef: string;
    isManager: boolean;
}
export interface AppBffAppPermissionRevokeRequest {
    phone: string;
    installRef: string;
}
export interface AppBffUserRemoveFromMcmRequest {
    userId: string;
    mcmIds: number[];
    requesterId?: string;
}
export interface AppBffUserRemoveFromCondoRequest {
    phone: string;
    modulockerIdxs: number[];
}
export interface AppBffEmptyBoxesRequest {
    siteId: string;
}
export interface AppBffEmptyBoxesByCondoRequest {
    condoId: string;
}
export interface AppBffOccupiedBoxesRequest {
    serialNumbers: string[];
}
export interface AppBffOccupiedBox {
    serialNumber: string;
    tag: number;
}
export interface AppBffEmptyBox {
    siteId: string;
    siteName: string;
    mcmRef: string;
    mcmName: string;
    boxId: string;
    tag: number;
    sizeLabel: string;
}
export interface AppBffPendingQuantityRequest {
    userId: string;
    status: number;
}
export interface AppBffPendingQuantity {
    siteId: string;
    quantity: number;
}
export interface AppBffDeliveryCountRequest {
    condoIds: string[];
    statuses: string[];
}
export interface AppBffDeliveryCount {
    condoId: string;
    quantity: number;
}
export interface AppBffRecipientDeliveryCountRequest {
    serialNumbers: string[];
    statuses: string[];
}
export interface AppBffRecipientDeliveryCount {
    recipientId: string;
    deliveryIds: string[];
}
export interface AppBffCondoDeliveryReadRequest {
    condoId: string;
    recipientIds?: string[];
    filter?: AppBffSiteDeliveryFilter;
    complementStyle?: AppBffComplementStyle;
}
