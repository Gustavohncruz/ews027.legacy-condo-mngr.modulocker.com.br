/**
 * @description Contrato da mensagem que entrega o link da sessão de cadastro de
 * destinatário (resident-enroll) criada pelo operador. O link já vem montado
 * pelo ews034, dono da sessão e do BASE_URL; o ews003 só formata e envia.
 */
export interface WppEnrollSessionLinkReqInterface {
    /** Telefone do destinatário que receberá a mensagem. */
    to: string;
    /** Nome do condomínio exibido na mensagem. */
    condo: string;
    /** Link da sessão: {BASE_URL}/resident-enroll/{token} */
    link: string;
}
