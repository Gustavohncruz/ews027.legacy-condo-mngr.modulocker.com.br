/**
 * @description Contrato da mensagem que leva ao gestor o token da janela de
 * abertura de boxes pelo terminal (`open-box`). O token é derivado pelo ews033;
 * o ews003 só formata e envia.
 */
export interface WppTerminalDoorOpenTokenReqInterface {
    /** Telefone do gestor que receberá o token. */
    to: string;
    /** Nome do gestor, na saudação. */
    manager: string;
    /** Token de 8 dígitos. */
    code: string;
    /** Nome do condomínio do equipamento. */
    condo: string;
    /** Nome do modulocker (descrição do equipamento). */
    modulocker: string;
}
