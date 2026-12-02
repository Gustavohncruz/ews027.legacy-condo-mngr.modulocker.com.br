import { FcmCallEnvelope } from './fcm-common.interface';

/**
 * Helper bus-fcm-notification-alert — credentialType '3'.
 * Persistido pelo app como Alert.
 *
 * 'notificationId' (camelCase) = id do alerta no app.
 * 'notificationID' (caixa alta, do nosso lado) = ack ao servidor.
 */
export interface FcmNotificationAlertReqInterface extends FcmCallEnvelope {
    /**
     * O morador na plataforma nova, para o alerta entrar na caixa dele.
     *
     * Opcional porque o envelope identifica o destino pelo **token do
     * aparelho**, e nem todo produtor conhece o morador. Sem ele o push sai
     * igual, e o alerta so nao aparece na lista do
     * `GET /api_mobile/OpenAlert/{id}`.
     */
    residentId?: string;
    notificationId: string;
    title: string;
    body?: string;
    /** fallback aceito quando body não vier */
    message?: string;
    transactionId?: string | null;
    locker?: string | null;
    box?: string | null;
    /** 'DD/MM/YYYY' */
    date: string;
    isViewed?: number;
    /** ISO */
    createdAt: string;
}
