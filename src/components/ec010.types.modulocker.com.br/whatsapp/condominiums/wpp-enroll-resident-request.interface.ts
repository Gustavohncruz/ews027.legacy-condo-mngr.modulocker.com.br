/**
 * @description Contrato da mensagem de registro de destinatário de encomendas
 * (enroll-resident). O ews003 (notify) monta o link `${baseUrl}/${token}` e
 * dispara o WhatsApp; os demais serviços do mesh consomem via ec016.
 */
export interface WppEnrollResidentReqInterface {
    /** Conta Meta do destinatário (phone/user) que receberá a mensagem. */
    to: string;
    /** Nome do condomínio exibido na mensagem. */
    condo: string;
    /** Nome do Modulocker (local) exibido na mensagem. */
    local: string;
    /** Token alfa128 que compõe o link de cadastro. */
    token: string;
}
