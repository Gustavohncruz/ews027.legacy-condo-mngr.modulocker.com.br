/**
 * O `GET /api_mobile/clientUserApp/{tipo}/{valor}` do contrato do app.
 *
 * E a raiz do contrato: dela saem o morador, a lista de condominios e os
 * complementos de endereco. O app chama depois de cada passo do cadastro e a
 * cada abertura, e a tela de selecao de condominio do app do sindico e derivada
 * dela — nao ha endpoint proprio para aquela tela.
 */

/** Os tipos de busca que o app usa: `0` telefone, `1` email, `6` id. */
export enum AppUserLookup {
    Phone = 'phone',
    Id = 'id',
}

export interface AppUserReadRequest {
    lookup: AppUserLookup;
    /**
     * Telefone com DDI, ou o `IDUSUARIO` que o app conhece — com a faixa
     * `APP_BFF_ACCOUNT_ID_OFFSET` —, ou o uuid da conta.
     */
    value: string;
}

/** Um complemento de endereco do morador, um por nivel da unidade. */
export interface AppUserComplement {
    kindId: string;
    kindIdx: number;
    /** `DSCOMPLEMENTO` — o nome do tipo. */
    label: string;
    /** `ORDEM` — do mais externo (torre) para o mais interno (apartamento). */
    order: number;
    valueId: string;
    valueIdx: number;
    value: string;
}

export interface AppUserModulocker {
    modulockerId: string;
    modulockerIdx: number;
    description: string;
    /**
     * `MLMCM.SNMCM` — o numero de serie do equipamento.
     *
     * E a **unica chave comum as duas plataformas**: o condominio que migrou
     * existe dos dois lados com identificadores diferentes, e so o serial diz
     * que a portaria de la e a mesma daqui. Quem depende disso e a uniao do
     * `MCMLIST` no ews044, que precisa entregar o condominio uma vez so.
     */
    serialNumber: string;
}

/**
 * O vinculo do morador com um condominio.
 *
 * **Um condominio, varios modulockers.** O `MCMLIST` do contrato do app e uma
 * lista de modulockers, com o condominio repetido em cada linha — e o que o
 * `SQL_MCMLIST` produz. Aqui os dois ficam separados, e quem achata e o ews044.
 */
export interface AppUserCondo {
    condoId: string;
    condoIdx: number;
    name: string;
    publicCode: string;
    street: string;
    number: string;
    district: string;
    zipCode: string;
    city: string;
    state: string;

    /**
     * O nome do morador **naquele condominio**.
     *
     * No legado o nome e da pessoa; aqui e do destinatario, e a mesma conta pode
     * atender nomes diferentes em condominios diferentes. O `NMUSUARIO` do fio e
     * um so, entao a escolha de qual nome vale e do ews044.
     */
    residentName: string;
    /**
     * `ResidentStatus` do ews034. A conversao para `STUSUARIO` e do ews044.
     *
     * Vem o vinculo em qualquer estado que o legado ainda lista: ativo,
     * aguardando, removido pelo sindico (`Inactive`) e bloqueado. O recusado
     * nao vem, porque o legado apaga a linha.
     */
    status: string;
    isHandicap: boolean;
    receiveOnlyOnHandiBoxes: boolean;
    /** O mesmo telefone tambem administra este condominio pelo app de gestao. */
    useManagementApp: boolean;

    /**
     * Os destinatarios da conta **neste condominio**.
     *
     * A encomenda no ews006 pertence ao destinatario, e nao a conta. Sem estes
     * ids o ews044 nao tem como pedir as encomendas da pessoa — e a mesma conta
     * pode ter mais de um destinatario no mesmo vinculo (nome e apelidos).
     */
    recipientIds: string[];

    /**
     * O `idx` da unidade do vinculo, que o ews044 publica como `IDENDERECO` no
     * `MCMLIST` e em cada `ENDECOMPL`. Ausente enquanto o vinculo nao tem
     * unidade (cadastro em andamento).
     */
    unitIdx?: number;

    modulockers: AppUserModulocker[];
    complements: AppUserComplement[];
}

export interface AppUserReadResult {
    residentId: string;
    residentIdx: number;
    /**
     * O `MLUSUARIO.IDUSUARIO` desta pessoa — **o `IDUSUARIO` do contrato do
     * app**, nas duas plataformas. Ausente enquanto o legado ainda nao conhece
     * a conta.
     */
    mlUsuarioIdx?: number;
    phone: string;
    firebaseToken?: string;
    /** A chave que decifra a senha de retirada. Vazia ate o cadastro terminar. */
    guid?: string;
    appOS?: string;
    appVersion?: string;
    /** O aviso de encomenda no WhatsApp; `MLUSUARIO.NOTIFYWPP` no legado. */
    notifyWhatsapp?: boolean;
    /**
     * O estado do app da conta — o `MLUSUARIO.IDSTAPP` do legado, que o app le
     * no `APPSTATUS`: `1` pendente de instalacao, `2` ativo, `3` bloqueado.
     */
    appStatus?: number;
    condos: AppUserCondo[];
}
