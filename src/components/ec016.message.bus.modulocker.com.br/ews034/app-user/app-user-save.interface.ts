/**
 * O `PUT /api_mobile/clientUserApp` do app, do lado da plataforma nova.
 *
 * E o passo que **cria o morador**: ate aqui existia um pedido de cadastro e um
 * telefone autenticado. O app manda o nome, a unidade escolhida na tela de
 * complementos e a versao instalada, e recebe de volta a chave de dados.
 *
 * Os identificadores sao os do ews034 — `condoId` e `kindId` em uuid. O
 * contrato do app e de inteiros, e quem traduz e o ews044.
 */
export interface AppUserSaveRequest {
    /** Somente digitos, com DDI. E a chave da conta. */
    phone: string;
    name: string;
    condoId: string;
    /** A unidade, na cadeia de tipos do condominio (torre, bloco, apartamento). */
    units: { kindId: string; value: string }[];

    /**
     * Os complementos do morador preenchidos, enderecados pelo `IDCOMPLEMENTO`
     * (o `idx` da linha por-morador criada no login). O ews034 grava cada valor
     * na sua linha e deriva a unidade deles.
     */
    complements?: { idComplemento: number; value: string }[];

    /**
     * As duas marcas de acessibilidade, **no vocabulario do ews034**.
     *
     * O contrato do app fala `CADEIRANTE` e `RECEIVEINCOMMONBOXES`, que nao sao
     * a mesma coisa nem tem o mesmo sentido de negacao. A traducao e do ews044,
     * junto com a dos identificadores.
     */
    isHandicap?: boolean;
    receiveOnlyOnHandiBoxes?: boolean;

    /** `SYSTEMOP` e `VERSIONOP` do contrato do app. */
    appOS?: string;
    appVersion?: string;
    firebaseToken?: string;

    /**
     * O pedido de ativacao que trouxe o morador ate aqui, quando houve um.
     * Fecha-lo e o que impede o mesmo codigo de abrir um segundo cadastro.
     */
    tokenHash?: string;
}

export interface AppUserSaveResult {
    residentId: string;
    /**
     * O `MLUSUARIO.IDUSUARIO` desta pessoa — **o `IDUSUARIO` que o app
     * carrega**. Ausente enquanto o legado ainda nao conhece a conta.
     */
    mlUsuarioIdx?: number;
    /** O `IDUSUARIO` do contrato do app. Ver a nota no fim do arquivo. */
    residentIdx: number;
    /** 64 hexadecimais. Emitida na primeira vez e nunca trocada. */
    guid: string;
}

/**
 * **O `idx` sai junto do `id` de proposito.**
 *
 * O contrato do app e de inteiros (`IDMCM`, `IDUSUARIO`), e o `serialize()` das
 * entidades esconde o `idx` justamente para o resto do sistema conversar por
 * uuid. Para o app essa regra e quebrada, e o `idx` da entidade e o inteiro que
 * vai no fio — a decisao e do ews044, que e quem responde pelo contrato legado.
 */
