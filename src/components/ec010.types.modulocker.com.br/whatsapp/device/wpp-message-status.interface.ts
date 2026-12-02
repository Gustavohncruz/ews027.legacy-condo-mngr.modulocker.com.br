export interface WppMessageStatusInterface {
    messageId: string;
    status: string;
    updatedAt?: Date;
    error?: string;
}

export interface WppMessageStatusBatchReqInterface {
    messageIds: string[];
}

export interface WppMessageStatusBatchResInterface {
    items: WppMessageStatusInterface[];
}
