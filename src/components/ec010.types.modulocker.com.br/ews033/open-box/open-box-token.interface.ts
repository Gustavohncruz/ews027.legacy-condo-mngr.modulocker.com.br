/**
 * @description Contrato do serviço atrio `open-box-token-request`: o device
 * (comando de shell `open-box --request-token <telefone>`) pede ao ews033 o
 * envio, ao gestor dono do telefone, do token que libera a janela de abertura
 * de boxes.
 *
 * O token não trafega para o device. O ews033 o calcula e manda ao gestor por
 * WhatsApp; o device faz a mesma conta com o telefone do comando e confere o
 * token digitado (como TOTP: dados conhecidos + relógio + janela):
 *   T      = floor(epoch em segundos / 60)
 *   digest = SHA-256(SERIAL + modulockerId + 5 últimos dígitos do telefone + T)
 *   offset = digest[31] & 0x0f
 *   token  = ((digest[offset] & 0x7f) << 24 | digest[offset+1] << 16
 *             | digest[offset+2] << 8 | digest[offset+3]) mod 10^8, 8 dígitos
 * com SERIAL em maiúsculas, modulockerId em minúsculas e T em decimal. O
 * device aceita os T de [agora-10, agora+1].
 */
export interface OpenBoxTokenRequestInterface {
    /** Telefone do gestor (Backoffice/Devops) que recebe o token, só dígitos. */
    phone: string;
}

export interface OpenBoxTokenResponseInterface {
    /** Linha do pedido no ews033 (tbl_027); vai nos eventos de abertura. */
    grantId: string;
    managerId: string;
    managerName: string;
    /** Telefone mascarado para a resposta do shell, ex.: "••••6559". */
    phoneMasked: string;
}

/** Motivo de recusa, em `response.reason` com código 400. */
export enum OpenBoxTokenRefuseReason {
    Invalid = 'invalid',
    NotManager = 'not-manager',
    /** O ews008 não tem o modulockerId do equipamento. */
    NoDevice = 'no-device',
    SendFailed = 'send-failed',
}
