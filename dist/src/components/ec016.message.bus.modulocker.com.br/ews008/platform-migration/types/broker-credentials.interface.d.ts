export interface BrokerCredentialsGetRequestInterface {
    serialNumber: string;
}
export interface BrokerCredentialsGetResponseInterface {
    exists: boolean;
    brokerUser?: string;
    brokerPassword?: string;
    brokerUrl?: string;
    brokerPort?: number;
}
