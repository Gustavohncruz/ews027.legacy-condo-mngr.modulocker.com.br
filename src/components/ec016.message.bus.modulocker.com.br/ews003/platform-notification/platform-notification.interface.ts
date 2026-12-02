/**
 * O pedido de notificação do sininho do console web.
 *
 * É o mesmo corpo do contrato uhura `notification.inapp.requested`
 * (`ec032`), para o serviço que não tem outbox em Postgres e chega ao ews003
 * pelo barramento RPC. Os dois caminhos gravam pelo mesmo serviço e se protegem
 * de repetição pelo par `source` + `dedupKey`.
 */
export interface PlatformNotificationRequestInterface {
    /** O serviço que pede, até 60 caracteres (ex.: `ews027`). */
    source: string;
    senderType: 'system' | 'user';
    /** Obrigatório quando `senderType` é `user`. */
    senderUserId?: string;
    /** Usuários da plataforma (o `id` da sessão do ews002), até 500. */
    recipientUserIds: string[];
    /** Até 200 caracteres. */
    title: string;
    /** Até 1000 caracteres. */
    body: string;
    severity?: 'info' | 'success' | 'warning' | 'error';
    /** Rota relativa do console (`/...`), até 300 caracteres. */
    route?: string;
    subject?: { type: string; id: string; label?: string };
    /** Até 200 caracteres. */
    dedupKey?: string;
}

export interface PlatformNotificationRequestResultInterface {
    notificationId: string;
    recipients: number;
    /** `true` quando o pedido repetia um já gravado e nada foi criado. */
    deduplicated: boolean;
}
