export interface MetaWebWhatsappInstance {
    phone: string;
    instance: string;
    description: string;
    isConnected: boolean;
}

export interface MetaWebWhatsappTextMessage {
    to: string;
    message: string;
    instance: string;
}

export interface MetaWebWhatsappSendedMessage {
    id: string;
    to: string;
    message: string;
    type: string;
}
