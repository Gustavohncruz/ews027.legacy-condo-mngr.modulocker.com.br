/**
 * Contrato do cmd ews034_chatSessionCreate: o ews003 (após o ews008 validar o
 * token do device) pede ao ews034 (dono dos condos) para criar uma sessão de
 * chat e devolver o link resident-enroll/{token}. Tipos no ec016.
 */
export interface ChatSessionCreateRequest {
    /** serialNumber do device (modulocker) já validado */
    deviceSerial: string;
    /** quem iniciou a conversa (From do webhook, ex: "whatsapp:+5511..."); opcional p/ compat */
    caller?: string;
}

export interface ChatSessionCreateResult {
    token: string;
    /** link dos termos: {BASE_URL}/resident-enroll/{token} */
    link: string;
    condoName: string;
}
