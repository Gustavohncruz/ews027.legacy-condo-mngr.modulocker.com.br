/**
 * "Apenas aplicativo" — PROPOSTA-IMPORTACAO-LEGADO §6.1 (resposta ao D1, T8).
 *
 * Payload do pattern `bus-legacy-import-set-app-only`: grava
 * `MLMCM.MANAGEMENTNODEJS` em **todos** os MCMs do install. O retorno é o
 * `MessageBusResponse` padrão do ec016.
 *
 * É a única escrita autorizada no Delphi neste fluxo, e ela acontece **depois**
 * da importação aplicada — durante a importação vale R4 (sem write-back).
 */
export interface LegacySetAppOnlyRequestInterface {
    /** MLINSTALL.UUIDINSTALL */
    uuidInstall: string;
    enabled: boolean;
}
