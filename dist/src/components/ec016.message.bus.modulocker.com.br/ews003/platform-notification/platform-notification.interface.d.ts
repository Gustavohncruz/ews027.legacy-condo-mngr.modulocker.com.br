export interface PlatformNotificationRequestInterface {
    source: string;
    senderType: 'system' | 'user';
    senderUserId?: string;
    recipientUserIds: string[];
    title: string;
    body: string;
    severity?: 'info' | 'success' | 'warning' | 'error';
    route?: string;
    subject?: {
        type: string;
        id: string;
        label?: string;
    };
    dedupKey?: string;
}
export interface PlatformNotificationRequestResultInterface {
    notificationId: string;
    recipients: number;
    deduplicated: boolean;
}
