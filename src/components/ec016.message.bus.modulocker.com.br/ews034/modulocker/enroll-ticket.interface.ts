/**
 * O QRCode de cadastro que o modulocker exibe na tela.
 *
 * O morador aponta a camera, o app manda o ticket para o BFF e recebe de volta
 * o modulocker — o app nunca abre o conteudo, entao o ticket e opaco por
 * construcao. No legado ele e `IDMCM,timestamp` cifrado com a ChaveBox
 * (`processKeepAlive` do ews027); nos condominios da plataforma nova quem
 * emite e o ews034, que e o dono do cadastro.
 *
 * O `ews034_modulockerEnrollTicket` responde **NotFound** quando o serial nao
 * e dele ou o condominio ainda e legado. E esse "nao e meu" que manda o ews033
 * perguntar ao ews027 — a resposta e roteamento, nao erro.
 */
export interface EnrollTicketRequest {
    serialNumber: string;
}

export interface EnrollTicketResult {
    ticket: string;
}

export interface EnrollTicketLookupRequest {
    ticket: string;
}

/** O que o ticket identifica. Os ids sao do ews034; quem traduz e o ews044. */
export interface EnrollTicketLookupResult {
    modulockerId: string;
    /** O `IDMCM` do contrato do app. Ver a nota no fim do arquivo. */
    modulockerIdx: number;
    serialNumber: string;
    condoId: string;
    condo: string;
}

/**
 * **O `idx` sai junto do `id` de proposito.**
 *
 * O contrato do app e de inteiros (`IDMCM`, `IDUSUARIO`), e o `serialize()` das
 * entidades esconde o `idx` justamente para o resto do sistema conversar por
 * uuid. Para o app essa regra e quebrada, e o `idx` da entidade e o inteiro que
 * vai no fio — a decisao e do ews044, que e quem responde pelo contrato legado.
 */
