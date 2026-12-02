/**
 * @description Contrato da mensagem que convida o morador a ler os termos de uso
 * e confirmar o pré-cadastro feito pelo síndico. O link já vem montado pelo
 * ews034, dono do pré-cadastro e do BASE_URL; o ews003 só formata e envia.
 */
export interface WppResidentTermsAcceptReqInterface {
    /** Telefone do morador que receberá a mensagem. */
    to: string;
    /** Nome do condomínio exibido na mensagem. */
    condo: string;
    /** Link do aceite: {BASE_URL}/resident/terms-accept/{slug} */
    link: string;
}
