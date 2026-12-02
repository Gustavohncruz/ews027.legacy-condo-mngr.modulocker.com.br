/**
 * O cadastro do morador pelo QRCode do modulocker, do lado da plataforma nova.
 *
 * Traduz dois passos do contrato do app legado:
 *
 * - `POST /api_mobile/clientUserFromMCMQRCODE` -> `ews034_appActivationStart`
 * - `PATCH /api_mobile/clientCheckUserFromAdmApp` -> `ews034_appActivationCheck`
 *
 * O codigo de ativacao nunca trafega de volta: o que se guarda e o que o app
 * apresenta e `sha256(telefone + codigo)`, que e tambem o usuario do Basic do
 * `login_mobile` com `newuser: 1`. O codigo em claro existe so no SMS.
 */
export interface AppActivationStartRequest {
    phone: string;
    /**
     * O modulocker do QRCode. Um dos dois basta: o uuid para quem chama pelo
     * cadastro, o `idx` para quem vem do contrato do app, onde o `IDMCM` do
     * corpo e o inteiro.
     */
    modulockerId?: string;
    modulockerIdx?: number;
}

export interface AppActivationStartResult {
    /** Ha um pedido de SMS gravado; o envio e do syncable do ews003. */
    queued: boolean;
    /**
     * A conta do telefone, criada aqui se ainda nao existia.
     *
     * O app precisa do `IDUSUARIO` antes de terminar o cadastro — e com ele que
     * ele chama o `PATCH clientUser/{id}` e monta o corpo do `PUT`. No legado a
     * linha do `MLUSUARIO` nasce neste mesmo passo.
     */
    residentId: string;
    residentIdx: number;
}

export interface AppActivationCheckRequest {
    /** `sha256(telefone + codigo)`. */
    tokenHash: string;
    /** Quando vem, e conferido contra o do pedido — e o caminho do login. */
    phone?: string;
}

/**
 * O pedido de ativacao conferido.
 *
 * `residentId` vazio quer dizer que o telefone ainda nao tem conta: e cadastro
 * novo, e o app vai preencher os complementos antes de gravar.
 */
export interface AppActivationCheckResult {
    phone: string;
    condoId: string;
    modulockerId: string;
    /** O `IDMCM` do contrato do app. Ver a nota no fim do arquivo. */
    modulockerIdx: number;
    serialNumber: string;
    residentId?: string;
    /** O `idx` da conta no ews034, quando ja ha conta. */
    residentIdx?: number;
    /**
     * O `MLUSUARIO.IDUSUARIO` desta pessoa — **o `IDUSUARIO` que o app
     * carrega**. Ausente enquanto o legado ainda nao conhece a conta.
     */
    mlUsuarioIdx?: number;

    /**
     * `true` quando o cadastro ja foi finalizado pelo app (a conta tem unidade e
     * chave de dados). `false` no cadastro que nasceu no login e ainda espera o
     * morador preencher os complementos — o ews044 usa isto, e nao a ausencia de
     * `residentId`, para decidir entre a tela de complementos e a home.
     */
    finished: boolean;

    /**
     * Os complementos **do morador**, um por nivel do condominio, ja com id
     * proprio (o `IDCOMPLEMENTO` do fio). Nascem vazios no login e o app os
     * preenche; e por estes ids que o `PUT` enderaca cada valor de volta.
     */
    complements: AppResidentComplement[];

    /**
     * O condominio do QRCode, com nome e endereco.
     *
     * No cadastro novo o morador ainda nao existe, entao a leitura do passo 8
     * nao tem o que devolver — e a tela de confirmacao do app monta o cartao do
     * condominio a partir **desta** resposta. Sem estes campos o cartao sai sem
     * nome e com o endereco vazio (`", -  - , "`), justamente na hora em que o
     * morador confirma em qual condominio esta se cadastrando.
     *
     * Os nomes acompanham o `AppUserCondo` da leitura, para o ews044 achatar os
     * dois do mesmo jeito.
     */
    condo: AppActivationCondo;
}

export interface AppActivationCondo {
    name: string;
    publicCode: string;
    street: string;
    number: string;
    district: string;
    zipCode: string;
    city: string;
    state: string;
}

/**
 * Um complemento do morador: o nivel (tipo) e o valor que ele digitou, com o id
 * proprio da linha por-morador (`IDCOMPLEMENTO`). Distinto do valor compartilhado
 * do condominio (`UnitKindValues`): aqui cada morador tem a sua linha.
 */
export interface AppResidentComplement {
    /** O tipo/nivel do complemento (torre, bloco, apto), uuid e inteiro. */
    kindId: string;
    kindIdx: number;
    label: string;
    order: number;
    /** A linha por-morador. `complementIdx` e o `IDCOMPLEMENTO` do fio. */
    complementId: string;
    complementIdx: number;
    /** Vazio (`''`) enquanto o morador nao preencheu. */
    value: string;
}

/**
 * **O `idx` sai junto do `id` de proposito.**
 *
 * O contrato do app e de inteiros (`IDMCM`, `IDUSUARIO`), e o `serialize()` das
 * entidades esconde o `idx` justamente para o resto do sistema conversar por
 * uuid. Para o app essa regra e quebrada, e o `idx` da entidade e o inteiro que
 * vai no fio — a decisao e do ews044, que e quem responde pelo contrato legado.
 */

/**
 * O reenvio do codigo para quem ja tem cadastro, na plataforma nova.
 *
 * Espelha o `AppActivationResendRequest` do ews027, com o identificador daqui:
 * `residentId` no lugar do `IDUSUARIO`.
 */
export interface AppActivationResendRequest {
    phone: string;
    residentId?: string;
    /**
     * O login do app de gestao: so recebe o codigo o gestor ativo com vinculo
     * ativo em `useManagementApp`, e quem nao e responde `Forbidden`.
     */
    manager?: boolean;
}

export interface AppActivationResendResult {
    queued: boolean;
}
