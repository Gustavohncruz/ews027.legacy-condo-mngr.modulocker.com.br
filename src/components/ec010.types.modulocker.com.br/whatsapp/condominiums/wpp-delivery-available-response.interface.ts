/**
 * Resposta do envio de WhatsApp "delivery disponível".
 *   - success: indica se o registro foi criado em tbl_016 no ews003.
 *   - messageId: uuid do registro criado em tbl_016 (presente em success=true).
 */
export interface WppDeliveryAvailableResInterface {
    success: boolean;
    messageId?: string;
}
