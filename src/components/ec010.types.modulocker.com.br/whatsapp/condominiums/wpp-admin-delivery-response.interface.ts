/**
 * Resposta dos envios de WhatsApp das operações da Administração sobre encomendas
 * (coletada / cancelada).
 *   - success: indica se o registro foi criado em tbl_016 no ews003.
 *   - messageId: uuid do registro criado em tbl_016 (presente em success=true).
 */
export interface WppAdminDeliveryResInterface {
    success: boolean;
    messageId?: string;
}
