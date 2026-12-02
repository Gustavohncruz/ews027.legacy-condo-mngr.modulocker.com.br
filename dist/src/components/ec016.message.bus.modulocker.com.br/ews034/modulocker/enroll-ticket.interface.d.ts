export interface EnrollTicketRequest {
    serialNumber: string;
}
export interface EnrollTicketResult {
    ticket: string;
}
export interface EnrollTicketLookupRequest {
    ticket: string;
}
export interface EnrollTicketLookupResult {
    modulockerId: string;
    modulockerIdx: number;
    serialNumber: string;
    condoId: string;
    condo: string;
}
