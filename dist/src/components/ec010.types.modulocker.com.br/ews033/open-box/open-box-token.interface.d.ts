export interface OpenBoxTokenRequestInterface {
    phone: string;
}
export interface OpenBoxTokenResponseInterface {
    grantId: string;
    managerId: string;
    managerName: string;
    phoneMasked: string;
}
export declare enum OpenBoxTokenRefuseReason {
    Invalid = "invalid",
    NotManager = "not-manager",
    NoDevice = "no-device",
    SendFailed = "send-failed"
}
