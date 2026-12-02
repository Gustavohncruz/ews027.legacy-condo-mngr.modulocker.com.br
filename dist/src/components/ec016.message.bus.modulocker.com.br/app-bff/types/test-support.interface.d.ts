export interface DevActivationCodeRequest {
    phone: string;
}
export interface DevActivationCodeResult {
    code: string;
    issuedAt: string;
}
export interface DevCondoRequest {
    name?: string;
    modulockerIdx?: number;
}
export interface DevCondoResult {
    condoId: string;
    condoName: string;
    modulockerIdx: number;
    serialNumber: string;
    mlDescription: string;
}
export interface Dev034MakeManagerRequest {
    phone: string;
    name: string;
    condoId: string;
}
export interface DevDeliveryRecipientRequest {
    residentId: string;
    condoId: string;
}
export interface DevDeliveryRecipientResult {
    recipientId: string;
    name: string;
    phone: string;
}
export declare enum DevDeliveryState {
    waitingPickup = "waitingPickup",
    deliveryDoorOpen = "deliveryDoorOpen",
    deliveryDoorLeftOpen = "deliveryDoorLeftOpen",
    deliveryDoorError = "deliveryDoorError"
}
export interface Dev006DeliveryCreateRequest {
    recipientId: string;
    recipientName: string;
    recipientPhone: string;
    code: string;
    condoId: string;
    condoDescription: string;
    mlDescription: string;
    mlSN: string;
    state: DevDeliveryState;
}
export interface Dev006DeliveryCreateResult {
    idx: number;
}
export interface Dev006DeliveryPickupRequest {
    idx: number;
}
export interface Dev027ModulockerRequest {
    idMcm: number;
}
export interface Dev027ModulockerResult {
    idMcm: number;
    idSite: string;
    name: string;
    serialNumber: string;
}
export interface Dev027MakeManagerRequest {
    idUsuario: number;
    idMcm: number;
}
export interface Dev027DeliveryCreateRequest {
    idUsuario: number;
    idMcm: number;
    password: string;
    state?: DevDeliveryState;
}
export interface Dev027DeliveryCreateResult {
    idTransacao: number;
}
export interface Dev027DeliveryPickupRequest {
    idTransacao: number;
}
export interface Dev034RecipientCreateRequest {
    phone: string;
    name: string;
    condoId: string;
}
export interface Dev034RecipientCreateResult {
    residentId: string;
}
export interface Dev027RecipientCreateRequest {
    phone: string;
    name: string;
    idMcm: number;
}
export interface Dev027RecipientCreateResult {
    idUsuario: number;
}
