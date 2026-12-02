/**
 * O que o ews044 pede e o que recebe, nas leituras que sustentam as telas dos
 * dois apps mobile.
 *
 * São tipos **do barramento**, e não o contrato do app. O JSON que o app lê
 * (`IDUSUARIO`, `MCMLIST`, `ENDECOMPL`, com inteiros e as grafias erradas
 * preservadas) é montado pelo ews044; aqui cada serviço fala com os
 * identificadores dele — uuid na plataforma nova, inteiro no legado.
 */

/** Como o usuário é localizado, espelhando o `searchParameter` do app. */
export enum AppBffUserLookup {
    Phone = 'phone',
    Email = 'email',
    Id = 'id',
}

export interface AppBffUserReadRequest {
    lookup: AppBffUserLookup;
    value: string;
}

/** O complemento de endereço do morador naquele condomínio. */
export interface AppBffComplement {
    /** Identificador do próprio serviço: uuid no ews034, inteiro no ews027. */
    id: string;
    kindId: string;
    /** `UUIDTIPOCOMPLEMENTO` no contrato do app — já é uuid nos dois lados. */
    kindUuid: string;
    /** O rótulo do tipo, por exemplo "Apartamento". */
    kindLabel: string;
    value: string;
    order: number;
    /**
     * O condomínio do complemento, na busca de destinatários da plataforma
     * nova. Lá o complemento é do vínculo com o condomínio, e o `IDCOMPLEMENTO`
     * do app depende da posição de cada modulocker dentro dele — sem saber de
     * qual condomínio é o complemento, o ews044 não tem como numerá-lo.
     */
    siteId?: string;
}

export interface AppBffCondo {
    /** Modulocker. `IDMCM` no legado, `serialNumber` na plataforma nova. */
    modulockerId: string;
    modulockerDescription: string;
    /** Condomínio. `IDSITE` no legado, id do `CondoModel` na plataforma nova. */
    siteId: string;
    siteDescription: string;
    street: string;
    number: string;
    district: string;
    zipCode: string;
    city: string;
    state: string;
    /** O usuário administra este condomínio. */
    isManager: boolean;
    /** O usuário é entregador neste condomínio. */
    isCourier: boolean;
    /**
     * O `ENTREGADOR` como o legado grava no parâmetro operacional do MCM, e como
     * o Delphi o manda ao app: `0` sem correio, `1` correio, `3` iFood e
     * correio. O `isCourier` achata o `3` em `false`, e o app do síndico
     * esconde a aba de correios. Ausente, vale o `isCourier`.
     */
    courierMode?: number;
    /**
     * Estado do vínculo, já normalizado: aguardando o síndico, ou não.
     */
    membership: AppBffMembership;
    /**
     * O `STUSUARIO` do vínculo como o legado grava: `0` ativo, `2` removido pelo
     * síndico, `3` bloqueado, `4` aguardando. O `SQL_MCMLIST` do Delphi lista o
     * vínculo em qualquer estado desde 20/08/2025, e o app apaga do aparelho o
     * que chega fora de `0` e `4`. Ausente, vale o `membership`.
     */
    status?: number;
    /**
     * O `IDENDERECO` do vínculo no legado (`MLUSUARIO_MLENDERECO`), que o Delphi
     * manda no `MCMLIST` e em cada `ENDECOMPL`. A plataforma nova não tem
     * endereço com id próprio e não manda.
     */
    addressId?: string;
    complements: AppBffComplement[];
}

export enum AppBffMembership {
    Active = 'active',
    Pending = 'pending',
}

export interface AppBffUser {
    /** Identificador do próprio serviço. */
    id: string;
    name: string;
    phone: string;
    /** Token do Firebase. */
    pushToken: string;
    /**
     * A chave estável do aparelho, em 64 caracteres hexadecimais.
     *
     * O app faz `hex.decode` dela para montar a chave AES que abre a senha de
     * retirada, então formato canônico com hífen não serve. Nunca rotaciona.
     */
    deviceKey: string;
    operatingSystem: string;
    appVersion: string;
    /** Cadeirante. */
    hasAccessibility: boolean;
    receiveOnRegularBoxes: boolean;
    notifyWhatsapp: boolean;
    notes: string;
    /**
     * `MLUSUARIO.IDSTAPP`, que o app le no `APPSTATUS`: `1` pendente de
     * instalacao, `2` ativo, `3` bloqueado.
     */
    appStatus?: number;
    /**
     * `MLUSUARIO.STUSUARIO`, o estado da conta (nulo vira `0`), que o Delphi
     * emite no `STUSUARIO` da raiz. Não é o estado de nenhum vínculo.
     */
    accountStatus?: number;
    /**
     * A senha de gestão, `MLUSUARIO.SENHA` como está gravada, que o Delphi
     * emite no `PSW`. Só o legado a tem.
     */
    managerPassword?: string;
    condos: AppBffCondo[];
}

export interface AppBffDeliveryReadRequest {
    /** Identificador do usuário no serviço consultado. */
    userId: string;
    /**
     * Quem fez a chamada, quando não é o dono da lista.
     *
     * O legado remapeia o status `14` para `4` quando o aparelho de **quem
     * pediu** está numa versão que não trata o estado novo. Ausente, o status
     * sai como está no banco.
     */
    requesterId?: string;
}

export interface AppBffDelivery {
    id: string;
    /** O QR Code, que viaja e é renderizado em claro. */
    ticket: string;
    /**
     * A senha de retirada **cifrada com a chave do cofre**, e não em claro.
     *
     * Quem a traduz para a chave do aparelho é o ews044, porque só ele sabe o
     * `deviceKey` de quem pediu.
     */
    password: string;
    modulockerDescription: string;
    box: string;
    boxSize: string;
    status: string;
    kind: string;
    complements: string;
    /** Nome de quem retira, quando a entrega é de terceiro. */
    usedBy: string;
    notes: string;
    createdAt: string;
    updatedAt: string;
    expiresAt: string;
    /**
     * O `IDTRANSACAO` do par da entrega no legado: a transação de onde ela foi
     * importada, ou a réplica que a plataforma nova gravou lá.
     *
     * As duas cópias podem estar abertas ao mesmo tempo, e só este número diz
     * que são a mesma caixa: a importada nasce sem QR.
     */
    legacyId?: string;
}

/**
 * A sondagem de status da lista que o app já tem em mão.
 *
 * Não há filtro por usuário no legado: quem informa o identificador da entrega
 * recebe o status dela.
 */
export interface AppBffDeliveryStatusRequest {
    deliveryIds: string[];
    requesterId?: string;
}

export interface AppBffDeliveryStatus {
    id: string;
    status: string;
    /**
     * Nome do destinatário. Vira `usedBy` na credencial que o app guarda.
     *
     * Na plataforma nova a entrega pode ter mais de um destinatário; aí vai o
     * de quem retirou, e vazio enquanto ninguém retirou.
     */
    usedBy: string;
}

/**
 * O filtro que as telas de condomínio mandam no corpo.
 *
 * Campo vazio significa "sem restrição", e não lista vazia: é assim que as duas
 * telas abrem, antes de o síndico escolher qualquer coisa.
 */
export interface AppBffSiteDeliveryFilter {
    /** Estados da entrega. Vazio significa o padrão do legado. */
    status: number[];
    modulockerIds: string[];
    /** Descrição do tamanho da caixa, como o catálogo do legado a grava. */
    boxSizes: string[];
    /** Casa com nome do morador, complemento de endereço, entrega e caixa. */
    search: string;
}

/**
 * Como o complemento de endereço sai montado nas listas do síndico.
 *
 * - `inline` (padrão): `RÓTULO VALOR` separados por espaço, numa linha só;
 * - `labelled-lines`: `RÓTULO : VALOR` em maiúsculas, um por linha (CRLF), na
 *   ordem do complemento. É o que o `ManagementOpenTransactionMCM` do Delphi
 *   manda (`getManagementTransactionMCM`), e só ele.
 */
export type AppBffComplementStyle = 'inline' | 'labelled-lines';

export interface AppBffSiteDeliveryReadRequest {
    siteId: string;
    /** Só a visão por morador informa; a do condomínio inteiro não filtra. */
    userId?: string;
    requesterId?: string;
    filter?: AppBffSiteDeliveryFilter;
    /** Ausente vale `inline`. */
    complementStyle?: AppBffComplementStyle;
    /**
     * Descarta a entrega sem senha, como o `getAllTransactionMCMADM` do Delphi:
     * a senha é `CASE ISNULL(L.QRCODE,'') WHEN '' THEN CR.PSW ELSE T.PSW END`, e
     * vazia ela não entra na lista. Só a lista ADM faz isso; ausente, não filtra.
     */
    skipWithoutPassword?: boolean;
}

/**
 * A entrega na visão de condomínio.
 *
 * É a mesma entrega do morador com o que só estas telas mostram: de quem é, em
 * qual modulocker e o complemento de endereço já montado numa linha.
 */
export interface AppBffSiteDelivery extends AppBffDelivery {
    /** Modulocker da entrega. O app do síndico o usa para abrir a caixa. */
    modulockerId: string;
    /** Nome do destinatário. */
    recipientName: string;
    /**
     * A chave do aparelho do **destinatário**, e não de quem pediu.
     *
     * É com ela que o legado cifra a senha nestas telas, e é o que deixa o
     * ews044 devolver exatamente o mesmo valor. Não serve para o síndico abrir
     * a senha — no legado também não servia.
     */
    recipientDeviceKey: string;
}

export interface AppBffDeliveryRenewRequest {
    deliveryId: string;
    /** O motivo que o síndico digita na tela. */
    notes: string;
}

export interface AppBffDeliveryRenewResult {
    deliveryId: string;
    notes: string;
    /**
     * Sempre vazio no legado.
     *
     * A renovação é assíncrona: o Delphi enfileira o comando e devolve o corpo
     * que recebeu, sem a validade nova. O campo existe porque o app o lê.
     */
    expiresAt: string;
}

export interface AppManagerTicketRequest {
    idMcm: number;
    idUsuario: number;
}

export interface AppManagerTicketResult {
    /** O ticket CBSP em Base64, como o app o renderiza em QR Code. */
    ticket: string;
}

export interface AppManagerAccessRequest {
    idUsuario: number;
}

/**
 * Uma linha da `MLUSUARIOADMACESSO`, ja resolvida ate o modulocker.
 *
 * O legado guarda a janela **por dia da semana**, uma linha para cada, e o
 * contrato do app tem uma entrada por modulocker. A escolha do dia fica no
 * ews044: e la que se sabe que horas sao para aquele modulocker, e e la que a
 * regra pode ser testada sem banco.
 */
export interface AppManagerAccessRow {
    idUsuario: number;
    idMcm: number;
    /**
     * `DIASEMANA`: de 1 a 7, com **domingo em 1**. Segue texto no legado, e vem
     * numero aqui.
     */
    weekday: number;
    /** `INICIO` e `FIM`, hora local do modulocker, no formato `HH:mm`. */
    start: string;
    end: string;
    /** O `GMT` do fuso da cidade do modulocker. Sem fuso cadastrado, zero. */
    gmt: number;
}

export interface AppBffAlertReadRequest {
    userId: string;
}

export interface AppBffAlert {
    /**
     * O identificador que viajou no push e volta no ack.
     *
     * No legado e o `PUSHGUID` — **o Delphi gera um GUID aqui** (`GuidCreate`)
     * e o ack procura a linha por ele. Publicar o id da linha no lugar faz o
     * ack nunca casar.
     */
    id: string;
    /**
     * A data do alerta, como o push a gravou: ISO 8601.
     *
     * O Delphi nao a calcula — ele le `data.date` do `PUSHSTRING` e devolve
     * como esta (`FormatDateTime('yyyy-mm-dd') + 'T' + ... + 'Z'`). Derivar de
     * outro campo aqui e o que fazia a data sair vazia.
     */
    date?: string;
    /**
     * O identificador **numerico** que o app publica como
     * `IDPUSHNOTIFICATION`/`notificationId`.
     *
     * O legado manda o `IDPUSHNOTIFICATION` da `MLPUSHNOTIFICATION`, e o app
     * nunca viu uuid nesta tela. Na plataforma nova o `id` e o identificador do
     * push, que pode ser uuid — este campo carrega o numero da linha para o
     * contrato continuar igual. Ausente, vale o `id`.
     */
    ref?: string;
    kind: string;
    title: string;
    body: string;
    deliveryId: string;
    modulockerDescription: string;
    box: string;
    createdAt: string;
}

export interface AppBffRecipientSearchRequest {
    /** Condomínios em que buscar, com os identificadores do serviço. */
    siteIds: string[];
    search: string;
    /** Estados do app a incluir, como o app do síndico envia. */
    appStatus: string[];
    offset: number;
    /** Zero significa "só contar", que é a primeira chamada da tela. */
    quantity: number;
}

export interface AppBffRecipient {
    /** O `mlUsuarioIdx ?? idx` da conta, ja escolhido pelo ews034. */
    id: string;
    /**
     * O `idx` da conta na plataforma nova.
     *
     * Vem junto com o `mlUsuarioIdx` porque o `id` sozinho nao diz qual dos
     * dois foi escolhido, e so o `idx` vai para a faixa da plataforma nova no
     * `IDUSUARIO` do ews044. Ausente, vale o `id`.
     */
    residentIdx?: number;
    /** O `IDUSUARIO` do legado gravado na conta, `null` quando ela nao tem. */
    mlUsuarioIdx?: number | null;
    name: string;
    phone: string;
    deliveryCount: number;
    appStatus: number;
    complements: AppBffComplement[];
    sites: AppBffRecipientSite[];
}

export interface AppBffRecipientSite {
    siteId: string;
    siteDescription: string;
    modulockers: AppBffRecipientModulocker[];
}

export interface AppBffRecipientModulocker {
    modulockerId: string;
    modulockerDescription: string;
    /**
     * O endereço de instalação do modulocker, pelo id do serviço dono.
     *
     * A tela de destinatários do app do síndico mostra o endereço e guarda esse
     * número junto — é o `IDENDERECO` do legado, que a resposta precisa levar
     * inteiro. Sem ele o item da lista chega sem a chave que a tela usa para
     * abrir o detalhe da instalação.
     *
     * A plataforma nova não tem endereço com id próprio e manda o `idx` da
     * unidade do vínculo da pessoa naquele condomínio, ou vazio sem unidade.
     */
    addressId: string;
    street: string;
    number: string;
    district: string;
    zipCode: string;
    city: string;
    state: string;
    membership: AppBffMembership;
    /**
     * O `STUSUARIO` do vínculo como o Delphi o devolve no `MCMS` da busca:
     * `0` ativo, `2` removido pelo síndico, `3` bloqueado, `4` aguardando.
     * Ausente, vale o `membership`.
     */
    status?: number;
}

export interface AppBffRecipientSearchResult {
    /** Total que casa com o filtro, independente da paginação. */
    total: number;
    recipients: AppBffRecipient[];
}

/**
 * O ack de um alerta, quando o push chega ao aparelho.
 *
 * Não é a leitura da lista: aqui vem **um** identificador, o que o push
 * carregava, e o efeito é marcá-lo como entregue. A lista continua no
 * `AppBffAlertReadRequest`, que consome a caixa inteira.
 */
export interface AppBffNotificationReadRequest {
    notificationId: string;
}

/** A plataforma de loja, como o app a numera: `0` iOS, `1` Android. */
export enum AppBffAppPlatform {
    Ios = 'ios',
    Android = 'android',
}

export interface AppBffAppVersionReadRequest {
    platform: AppBffAppPlatform;
}

export interface AppBffAppVersion {
    /**
     * O número do build, e não o semver.
     *
     * O app faz `int.parse` neste campo: semver aqui derruba a tela de
     * atualização.
     */
    buildNumber: string;
    updateRequired: boolean;
}

/** A versão que o aparelho do morador está rodando, em semver. */
export interface AppBffUserVersionSaveRequest {
    userId: string;
    version: string;
}

/** A escolha do morador por receber aviso no WhatsApp. */
export interface AppBffWppNotificationSaveRequest {
    userId: string;
    notify: boolean;
}

/** O bloqueio do morador pelo sindico. */
export interface AppBffUserBlockSaveRequest {
    userId: string;
    blocked: boolean;
    /**
     * O sindico que decidiu, para o legado registrar em `IDUSUARIOREST`: o
     * `IDUSUARIO` do app como veio, com a faixa `APP_BFF_ACCOUNT_ID_OFFSET`.
     */
    decidedBy?: string;
    /**
     * So no desbloqueio: o ews044 ja conferiu que `decidedBy` e sindico ativo
     * em alguma das plataformas, e este lado nao confere de novo.
     *
     * E o que faz o sindico de uma plataforma desbloquear o morador na outra,
     * como no `UnBlockUser` do Delphi, onde qualquer sindico ativo libera todos
     * os vinculos da pessoa.
     */
    adminVerified?: boolean;
}

/** Se o usuario e sindico ativo nesta plataforma: conta ativa com gestao ativa. */
export interface AppBffManagerCheckRequest {
    /** O `IDUSUARIO` do app como veio, com a faixa `APP_BFF_ACCOUNT_ID_OFFSET`. */
    userId: string;
}

export interface AppBffManagerCheckResult {
    active: boolean;
}

/** Quem espera a aprovacao do sindico, por instalacao. */
export interface AppBffPendingListRequest {
    siteId: string;
}

/**
 * Uma autorizacao esperando o sindico.
 *
 * `mcmRef` e o identificador do modulocker **na plataforma que respondeu** — o
 * `IDMCM` que o app conhece sai do ews044, que e quem conhece o deslocamento
 * dos identificadores.
 */
export interface AppBffPendingAuthorization {
    userId: string;
    mcmRef: string;
    name: string;
    phone: string;
    complement: string;
    mcmName: string;
    /**
     * So a plataforma nova manda: o `idx` da conta e o `MLUSUARIO.IDUSUARIO` que
     * ela guarda. Sao o que o ews044 precisa para registrar na projecao o
     * pendente que ela ainda nao conhece — sem isso ele nao tem `IDUSUARIO` para
     * mostrar, e a decisao nao teria como voltar.
     */
    residentIdx?: number;
    mlUsuarioIdx?: number;
}

/**
 * A decisao do sindico sobre quem espera.
 *
 * Vai em lote porque a tela decide varios de uma vez, e `approved` vale para
 * todos os itens da chamada.
 */
export interface AppBffPendingDecideRequest {
    items: { userId: string; mcmRef: string }[];
    approved: boolean;
    /** O sindico que decidiu, para o legado registrar em `IDUSUARIOREST`. */
    decidedBy?: string;
}

/** A senha de gestao do sindico, que so existe no legado. */
export interface AppBffManagerPasswordRequest {
    userId: string;
}

export interface AppBffManagerPasswordSaveRequest {
    userId: string;
    password: string;
}

export interface AppBffManagerLoginRequest {
    userId: string;
    password: string;
}

/** Os modulockers que o sindico administra, depois do login aceito. */
export interface AppBffManagerLoginResult {
    userId: string;
    mcmIds: number[];
}

/**
 * O cancelamento de uma entrega pelo sindico.
 *
 * `requesterId` e quem pediu, e nao o destinatario: o legado so cancela se quem
 * pede for administrador ativo daquele modulocker, como faz o Delphi
 * (`Model.Transaction.pas:634`).
 */
export interface AppBffCancelDeliveryRequest {
    transactionId: string;
    requesterId: string;
}

/**
 * O ticket de abertura de caixa pelo gestor.
 *
 * `phone` identifica o gestor: a conta do ews034 nao guarda vinculo com o
 * `IDUSUARIO` do legado, e o telefone e a unica chave que as duas plataformas
 * entendem sem traducao.
 */
export interface AppBffAdminOpenBoxRequest {
    /** O `idx` do modulocker, ja sem o deslocamento do app. */
    modulockerRef: string;
    phone: string;
}

/** O ticket pronto, como o app o mostra. */
export interface AppBffAdminTicketResult {
    ticket: string;
    descr: string;
}

/**
 * Uma operacao do gestor sobre uma entrega.
 *
 * `deliveryId` e o uuid da entrega no ews006 — o `IDTRANSACAO` do app e
 * traduzido no ews044. `reason` so vale para coleta e adicao de item; a
 * resolucao de porta nao o carrega.
 */
export interface AppBffDeliveryTicketRequest {
    deliveryId: string;
    adminId: string;
    phone: string;
    reason?: string;
}

/**
 * A renovacao ou o cancelamento de uma entrega, pedidos pelo app do gestor.
 *
 * Uma entrega por chamada, e nao o lote do backoffice: o app opera sobre a
 * entrega que esta na tela. `adminId` e o gestor no ews034, que o ews006 grava
 * como autor da acao.
 */
export interface AppBffDeliveryActionRequest {
    deliveryId: string;
    adminId: string;
    phone: string;
    reason?: string;
}

/** O desfecho da acao: `errorMessage` e recusa de negocio, para a tela. */
export interface AppBffDeliveryActionResult {
    success: boolean;
    errorMessage?: string;
    /**
     * So na renovacao: o prazo que a entrega tinha **antes** de renovar, em ISO
     * UTC e sem arredondar. E o que o `PUT transaction/renew` do Delphi devolve
     * em `VALIDADE` — ele le o `DHVALIDITY` antes da fila efetivar o prazo novo.
     */
    expiresAt?: string;
}

/** A abertura de caixa pelo gestor, no legado: so o equipamento e quem pede. */
export interface AppBffLegacyOpenBoxRequest {
    idMcm: number;
    idUsuario: number;
}

/**
 * Uma operacao do gestor sobre uma entrega, no legado.
 *
 * `tag` e a caixa dentro do equipamento (`MLBOX.TAG`), e nao o `IDBOX`.
 */
export interface AppBffLegacyDeliveryTicketRequest {
    idTransacao: number;
    idUsuario: number;
    tag: number;
}

/** O gestor da plataforma nova, pelo telefone. */
export interface AppBffAgentByPhoneRequest {
    phone: string;
}

/** O que o ews006 chama de `adminId`. */
export interface AppBffAgentResult {
    adminId: string;
    phone: string;
    /** Os condominios que o gestor administra — os mesmos que o login devolve. */
    managedCondoIds?: string[];
}

/** Os sindicos de um condominio da plataforma nova. */
export interface AppBffManagerDevicesRequest {
    condoId: string;
}

/**
 * O aparelho de um sindico: a conta de morador com o telefone do gestor.
 *
 * `residentId` e a conta, e e por ela que a caixa de alertas do ews003 guarda o
 * que foi enviado. Sindico sem conta, ou com conta sem token, nao vem: nao ha
 * aparelho para onde mandar.
 */
export interface AppBffManagerDevice {
    residentId: string;
    phone: string;
    firebaseToken: string;
}

/**
 * Concluir ou cancelar uma entrega cuja porta ficou aberta.
 *
 * `command` e `0` para concluir e `1` para cancelar — e o que o app manda, e o
 * que decide entre `CONCLUINDO` e `CANCELANDO` no legado.
 */
export interface AppBffResolveDeliveryRequest {
    transactionId: string;
    command: number;
    requesterId: string;
}

/**
 * Conceder a permissao de usar o app, numa instalacao.
 *
 * `isManager` distingue gestor de destinatario comum -- e o `FLUSERADM` do
 * legado, invertido no corpo que o ews034 monta.
 */
export interface AppBffAppPermissionGrantRequest {
    name: string;
    phone: string;
    installRef: string;
    isManager: boolean;
}

/** Retirar a permissao de usar o app: o vinculo fica suspenso. */
export interface AppBffAppPermissionRevokeRequest {
    phone: string;
    installRef: string;
}

/**
 * Tirar o morador de um ou mais modulockers.
 *
 * `requesterId` e o sindico logado, que o legado grava em `IDUSUARIOREST`: sem
 * ele a auditoria registra quem foi removido, e nao quem removeu.
 */
export interface AppBffUserRemoveFromMcmRequest {
    userId: string;
    mcmIds: number[];
    requesterId?: string;
}

/**
 * O mesmo pedido, na plataforma nova.
 *
 * O morador viaja pelo **telefone**, a chave que as duas plataformas entendem
 * sem traducao, e os equipamentos pelo `idx` do ews034 — o deslocamento do
 * `IDMCM` nao atravessa o barramento.
 */
export interface AppBffUserRemoveFromCondoRequest {
    phone: string;
    modulockerIdxs: number[];
}

/** As caixas livres de uma instalacao. */
export interface AppBffEmptyBoxesRequest {
    siteId: string;
}

/** As caixas livres de um condominio da plataforma nova. */
export interface AppBffEmptyBoxesByCondoRequest {
    condoId: string;
}

/** Quais caixas destes equipamentos estao ocupadas. */
export interface AppBffOccupiedBoxesRequest {
    serialNumbers: string[];
}

/** Uma caixa ocupada: o equipamento e o numero dela. */
export interface AppBffOccupiedBox {
    serialNumber: string;
    tag: number;
}

/** Uma caixa livre, com o equipamento e a instalacao a que pertence. */
export interface AppBffEmptyBox {
    siteId: string;
    siteName: string;
    mcmRef: string;
    mcmName: string;
    boxId: string;
    tag: number;
    sizeLabel: string;
}

/** Quantas encomendas em cada instalacao que o sindico administra. */
export interface AppBffPendingQuantityRequest {
    userId: string;
    /** O estado da transacao que a tela pediu, como o app o numera. */
    status: number;
}

export interface AppBffPendingQuantity {
    siteId: string;
    quantity: number;
}

/**
 * A contagem da plataforma nova: entregas por condominio, nos estados do legado
 * que o app pediu (`STTRANSACAO`, como o app numera).
 */
export interface AppBffDeliveryCountRequest {
    condoIds: string[];
    statuses: string[];
}

/** Um por condominio pedido, inclusive os que nao tem entrega (`quantity` 0). */
export interface AppBffDeliveryCount {
    condoId: string;
    quantity: number;
}

/**
 * As entregas de cada destinatario nos equipamentos pedidos, nos estados do
 * legado que o app pediu (`STTRANSACAO`, como o app numera) — o `QTDTRANSACAO`
 * e a chave `ENCOMENDA` da busca de destinatarios do sindico.
 *
 * `serialNumbers` sao os **numeros de serie** dos equipamentos, que e como o
 * ews006 os conhece: o Delphi conta pelo `IDMCM` do filtro da tela, e nao pelo
 * condominio inteiro.
 */
export interface AppBffRecipientDeliveryCountRequest {
    serialNumbers: string[];
    statuses: string[];
}

/**
 * Um por destinatario que tem entrega; quem nao tem nao volta.
 *
 * Volta a lista de entregas, e nao a quantidade: a mesma pessoa pode ter mais
 * de um destinatario **na mesma entrega** (a entrega por unidade leva todos os
 * da unidade), e so quem conhece a pessoa — o ews034 — pode contar cada entrega
 * uma vez. `deliveryIds` e o inteiro da entrega, em texto.
 */
export interface AppBffRecipientDeliveryCount {
    recipientId: string;
    deliveryIds: string[];
}

/**
 * As listas de entregas do sindico na plataforma nova: o condominio inteiro ou,
 * com `recipientIds`, so as de um morador.
 *
 * O morador vai pelos destinatarios dele naquele condominio, e nao pela conta:
 * a entrega no ews006 e enderecada ao destinatario, e a mesma pessoa pode ter
 * mais de um. No filtro, `modulockerIds` sao os **numeros de serie** dos
 * equipamentos, que e como o ews006 os conhece.
 *
 * A resposta e `AppBffSiteDelivery[]`, a mesma do legado. `modulockerId` volta
 * com o numero de serie; `password` e `ticket` so saem com `recipientIds`, e
 * sao os do proprio morador; `recipientDeviceKey` vai vazio, porque o ews006
 * nao conhece o aparelho.
 */
export interface AppBffCondoDeliveryReadRequest {
    condoId: string;
    recipientIds?: string[];
    filter?: AppBffSiteDeliveryFilter;
    /** Ausente vale `inline`. */
    complementStyle?: AppBffComplementStyle;
}
