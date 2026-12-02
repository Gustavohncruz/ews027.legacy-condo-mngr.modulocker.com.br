export interface IUserModel {
    avatarUrl?: string;
    name?: string;
    nick?: string;
    smsNotifications?: boolean;
    emailSubscriber?: boolean;
    whatsappSubscriber?: boolean;
    currentAccountId?: string;
    currentPhone?: string;
    isHandi: boolean;
    receiveOnRegularBoxes: boolean;
    currentToken?: string;
}
