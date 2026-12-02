/**
 * O `GET /api_mobile/ComplementStandard/{IDMCM}` do contrato do app, no legado.
 *
 * E o que a tela de cadastro usa para montar o formulario de endereco: um campo
 * por tipo de complemento do modulocker — torre, bloco, apartamento —, cada um
 * com os valores ja cadastrados para oferecer.
 *
 * Sai de `MLMCM_COMPLEMENTOPADRAO` juntando `MLMCM`, `MLINSTALL` e
 * `MLTIPOCOMPLEMENTO`, na ordem `IDENDERECO, ORDEM, VLCOMPLEMENTO`. O app chama
 * com o primeiro modulocker do condominio (`complements_controller.dart:54`), e
 * nao com todos.
 */
export interface AppComplementStandardRequest {
    idMcm: number;
}

export interface AppComplementValue {
    /** `UUIDMCM_COMPLEMENTOPADRAO` no fio — ja e uuid no legado, sem as chaves. */
    valueId: string;
    value: string;
}

export interface AppComplementKind {
    /** `UUIDTIPOCOMPLEMENTO` no fio, tambem sem as chaves. */
    kindId: string;
    /** `DSCOMPLEMENTO` — o nome do tipo, que vira o rotulo do campo. */
    label: string;
    /** `SOMENTENUMERO`. O app compara com `> 0`, entao e numero, nao booleano. */
    onlyNumber: number;
    /**
     * Os valores oferecidos. **Vazio quando `onlyNumber` e 1**, e nao por falta
     * de cadastro: o tipo numerico e campo livre, e o Delphi tambem nao monta a
     * lista nesse caso.
     */
    values: AppComplementValue[];
}

export interface AppComplementStandardResult {
    idSite: string;
    kinds: AppComplementKind[];
}
