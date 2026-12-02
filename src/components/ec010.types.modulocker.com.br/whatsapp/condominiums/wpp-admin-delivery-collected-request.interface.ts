/**
 * Requisição do WhatsApp "encomenda coletada pela Administração".
 * Template utility condo_notification_admin_delivery_collected_v4.
 *   - modulockerName: local do Modulocker (coluna description do modulocker).
 *   - unitKinds: pares "chave valor" da unidade (ex.: ["Apto 101", "Bloco B"]).
 *   - boxTag: número do box da encomenda.
 *   - observation: observação da encomenda; ausente vira "-" no template.
 */
export interface WppAdminDeliveryCollectedReqInterface {
    to: string;
    name: string;
    modulockerName: string;
    condoName: string;
    unitKinds: string[];
    boxTag: number;
    date: string;
    time: string;
    observation?: string;
    deliveryId?: string;
    transactionId?: string;
}
