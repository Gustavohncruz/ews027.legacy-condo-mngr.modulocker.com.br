/**
 * Consulta do ews033 ao ews045: quem e' um numero de serie.
 *
 * O ews033 nao guarda inventario de modem; quando precisa saber se um serial
 * existe no dominio — para recusar mensagem de aparelho desconhecido — ele
 * pergunta por aqui.
 */
export interface ModemFindBySerialRequestInterface {
    serialNumber: string;
}

export interface ModemFindBySerialResultInterface {
    id: string;
    serialNumber: string;
    description: string;
    model: string;
    fsmState: string;
}
