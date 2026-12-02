/**
 * O `GET /api_mobile/ComplementStandard/{IDMCM}` do contrato do app.
 *
 * E o que a tela de cadastro usa para montar o formulario de endereco: um campo
 * por tipo de complemento do condominio — torre, bloco, apartamento —, cada um
 * com os valores ja cadastrados para oferecer.
 *
 * **A lista sai plana, por tipo.** No ews034 os valores sao uma arvore (o
 * apartamento pende da torre), mas o contrato do app nao tem onde guardar o
 * vinculo, e o proprio cadastro resolve a cadeia na hora de gravar
 * (`ews034_appUserSave`), pela ordem dos tipos.
 */
export interface AppComplementStandardRequest {
    condoId: string;
}

export interface AppComplementValue {
    valueId: string;
    /** O inteiro do complemento no contrato do app. Ver a nota no fim do arquivo. */
    valueIdx: number;
    value: string;
}

export interface AppComplementKind {
    /** `UUIDTIPOCOMPLEMENTO` do contrato do app. */
    kindId: string;
    /** `IDTIPOCOMPLEMENTO` — o inteiro do mesmo tipo. Ver a nota no fim do arquivo. */
    kindIdx: number;
    /** `DSCOMPLEMENTO` — o nome do tipo, que vira o rotulo do campo. */
    label: string;
    /** `ORDEM` — a ordem em que os campos aparecem na tela. */
    order: number;
    values: AppComplementValue[];
}

export interface AppComplementStandardResult {
    condoId: string;
    kinds: AppComplementKind[];
}

/**
 * **O `idx` sai junto do `id` de proposito.**
 *
 * O contrato do app e de inteiros (`IDTIPOCOMPLEMENTO`, `IDCOMPLEMENTO`), e o
 * `serialize()` das entidades esconde o `idx` justamente para o resto do
 * sistema conversar por uuid. Para o app essa regra e quebrada, e o `idx` da
 * entidade e o inteiro que vai no fio — a decisao e do ews044, que e quem
 * responde pelo contrato legado.
 */
