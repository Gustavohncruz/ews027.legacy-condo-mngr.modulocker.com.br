/**
 * Chaves string dos status de mensagem Twilio/Meta expostas ao frontend.
 * @see https://www.twilio.com/docs/messaging/api/message-resource#message-status-values
 */
export enum WppMessageStatusKey {
    accepted    = 'accepted',
    queued      = 'queued',
    scheduled   = 'scheduled',
    sending     = 'sending',
    sent        = 'sent',
    delivered   = 'delivered',
    read        = 'read',
    canceled    = 'canceled',
    failed      = 'failed',
    undelivered = 'undelivered',
    unknown     = 'unknown',
}
