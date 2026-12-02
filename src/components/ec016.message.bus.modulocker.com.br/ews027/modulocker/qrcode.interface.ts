/**
 * O QRCode de cadastro exibido na tela do modulocker legado.
 *
 * O conteudo e `IDMCM,timestamp` cifrado em AES-256-CBC com a ChaveBox, IV
 * embutido, em Base64 — quem monta e o `processKeepAlive`. O app trata a string
 * como opaca e pergunta ao servidor de quem ela e, e e isso que permite formato
 * diferente nas duas plataformas sem tocar no app.
 *
 * **O carimbo de tempo nao e conferido na volta**
 * (`TIDMCMFROMTOKEN.IDMCMFromToken`): so o `IDMCM` e lido. O QRCode fica dias na
 * tela do equipamento, e passar a expira-lo quebraria o cadastro de quem chega
 * depois.
 */
export interface AppQrCodeResolveRequest {
    /** O conteudo lido da camera, exatamente como veio. */
    ticket: string;
}

export interface AppQrCodeResolveResult {
    idMcm: number;
}
