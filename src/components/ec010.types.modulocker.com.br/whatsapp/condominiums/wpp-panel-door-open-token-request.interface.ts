/**
 * @description Contrato da mensagem que leva ao gestor o token de abertura de
 * box vazio pelo painel. O token é gerado e validado pelo ews033; o ews003 só
 * formata e envia.
 */
export interface WppPanelDoorOpenTokenReqInterface {
    /** Telefone do gestor que receberá o token. */
    to: string;
    /** Nome do gestor, na saudação. */
    manager: string;
    /** Token de 8 dígitos. */
    code: string;
    /** Número do box no equipamento. */
    tag: number;
    serialNumber: string;
    /** Nome do condomínio do equipamento. */
    condo: string;
    /** Nome do operador que pediu a abertura. */
    operator: string;
}
