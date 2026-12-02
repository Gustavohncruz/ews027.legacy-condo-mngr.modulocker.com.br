/**
 * Teto de espera das leituras do app mobile.
 *
 * O transporte dos dois apps corta em 15 segundos
 * (`NetworkComms.httpRequestLimitTime`), e o ews044 ainda precisa perguntar as
 * duas plataformas e juntar antes de responder. Dez segundos deixam margem para
 * isso; os 40s usados em outros canais deste componente estourariam o app.
 */
export const APP_BFF_READ_TIMEOUT_MS = 10_000;

/**
 * O `IDUSUARIO` do app de quem a plataforma nova conhece **sem** o numero do
 * legado: `APP_BFF_ACCOUNT_ID_OFFSET + idx` da conta no ews034.
 *
 * Quem tem `mlUsuarioIdx` e conhecido por ele, abaixo da faixa. O ews044 publica
 * o numero e o ews034 o le de volta pela mesma regra, sem tentar a outra
 * numeracao: o `idx` cru de uma conta pode ser o `mlUsuarioIdx` de outra pessoa.
 * O maior `MLUSUARIO.IDUSUARIO` do legado esta muito abaixo deste piso.
 */
export const APP_BFF_ACCOUNT_ID_OFFSET = 200_000;
