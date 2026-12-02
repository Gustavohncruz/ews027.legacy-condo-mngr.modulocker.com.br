import { WppMessageFormatterKey } from './wpp-message-formatter-key.enum';
import { WppMessageStatusKey } from './wpp-message-status-key.enum';
export interface WppHookStepDetail {
    fromStatus: WppMessageStatusKey;
    toStatus: WppMessageStatusKey;
    applied: boolean;
    errorCode: string | null;
    errorDescription: string | null;
    createdAt: Date;
}
export interface WppMessageDetail {
    messageId: string;
    metaId: string | null;
    formatter: WppMessageFormatterKey;
    args: Record<string, unknown>;
    solvedMessage: string | null;
    status: WppMessageStatusKey;
    errorCode: string | null;
    errorDescription: string | null;
    steps: WppHookStepDetail[];
}
export interface WppMessageDetailBatchReq {
    messageIds: string[];
}
export interface WppMessageDetailBatchRes {
    items: WppMessageDetail[];
}
