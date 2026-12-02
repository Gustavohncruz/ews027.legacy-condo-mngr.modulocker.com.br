export declare enum WhatsAppMessageTypes {
    text = 0,
    qrcode = 1,
    image = 2,
    condoAdminInvite = 3,
    backofficeInvite = 4,
    condoCollected = 5,
    condoCanceled = 6,
    ssDoorOpen = 7,
    ssCollected = 8,
    pswRecovery = 9,
    ssRentalReceipt = 10,
    vsManagerInvite = 11,
    newType1 = 12,
    newType2 = 13,
    newType3 = 14,
    newType4 = 15,
    newType5 = 16,
    newType6 = 17,
    newType7 = 18,
    newType8 = 19,
    newType9 = 20
}
export interface IWhatsappMessage {
    transactionId?: string;
    type: WhatsAppMessageTypes;
    text: string;
    qrcode?: string;
    image?: string;
    to: string;
    ownerId?: string;
}
