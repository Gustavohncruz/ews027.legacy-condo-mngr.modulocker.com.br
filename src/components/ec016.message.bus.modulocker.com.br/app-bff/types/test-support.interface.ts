/**
 * Contratos dos comandos de apoio a teste, so' em dev.
 *
 * Cada servico responde com os identificadores dele — uuid no ews034 e no
 * ews006, inteiro no ews027. Quem traduz para o que o app enxerga e o ews044.
 */

/** O ultimo codigo de SMS emitido para o telefone, como o morador o recebe. */
export interface DevActivationCodeRequest {
    phone: string;
}

export interface DevActivationCodeResult {
    code: string;
    issuedAt: string;
}

/** O condominio da plataforma nova, pelo nome ou pelo modulocker. */
export interface DevCondoRequest {
    name?: string;
    modulockerIdx?: number;
}

export interface DevCondoResult {
    condoId: string;
    condoName: string;
    modulockerIdx: number;
    serialNumber: string;
    mlDescription: string;
}

/** Na plataforma nova o gestor e o agente do condominio com acesso ao app de gestao. */
export interface Dev034MakeManagerRequest {
    phone: string;
    name: string;
    condoId: string;
}

/** O destinatario do morador no condominio, que e a chave da entrega no ews006. */
export interface DevDeliveryRecipientRequest {
    residentId: string;
    condoId: string;
}

export interface DevDeliveryRecipientResult {
    recipientId: string;
    name: string;
    phone: string;
}

/**
 * Os estados que a entrega nasce, na FSM do ews006.
 *
 * `waitingPickup` e a encomenda no armario, aguardando o morador. Os outros
 * sao encomendas que existem e ainda nao estao disponiveis para ele.
 */
export enum DevDeliveryState {
    waitingPickup = 'waitingPickup',
    deliveryDoorOpen = 'deliveryDoorOpen',
    deliveryDoorLeftOpen = 'deliveryDoorLeftOpen',
    deliveryDoorError = 'deliveryDoorError',
}

export interface Dev006DeliveryCreateRequest {
    recipientId: string;
    recipientName: string;
    recipientPhone: string;
    /** Os seis digitos em claro, como a entrega real guarda na plataforma nova. */
    code: string;
    condoId: string;
    condoDescription: string;
    mlDescription: string;
    mlSN: string;
    state: DevDeliveryState;
}

export interface Dev006DeliveryCreateResult {
    idx: number;
}

export interface Dev006DeliveryPickupRequest {
    idx: number;
}

export interface Dev027ModulockerRequest {
    idMcm: number;
}

export interface Dev027ModulockerResult {
    idMcm: number;
    idSite: string;
    name: string;
    serialNumber: string;
}

/** No legado o gestor e o vinculo com `FLUSERADM = 1`, ativo. */
export interface Dev027MakeManagerRequest {
    idUsuario: number;
    idMcm: number;
}

export interface Dev027DeliveryCreateRequest {
    idUsuario: number;
    idMcm: number;
    /** Os seis digitos em claro; o ews027 cifra com a ChaveBox, como o cofre. */
    password: string;
    /**
     * Aguardando retirada (0) quando ausente. O legado so' tem par para a porta
     * deixada aberta (8) e o erro de porta (7); a porta da entrega ainda aberta
     * nao existe la', porque o legado so' grava a transacao depois que ela fecha.
     */
    state?: DevDeliveryState;
}

export interface Dev027DeliveryCreateResult {
    idTransacao: number;
}

export interface Dev027DeliveryPickupRequest {
    idTransacao: number;
}

/**
 * O morador cadastrado sem app, pelo caminho do backoffice: na plataforma nova
 * o `ResidentService.createResident` (o `POST /v1/residents`), no legado o
 * convite do sindico (`CondoAdminUserCommandService.invite`) com o nome. Telefone
 * que ja existe e reaproveitado, como nos dois caminhos reais.
 */
export interface Dev034RecipientCreateRequest {
    phone: string;
    name: string;
    condoId: string;
}

export interface Dev034RecipientCreateResult {
    residentId: string;
}

export interface Dev027RecipientCreateRequest {
    phone: string;
    name: string;
    idMcm: number;
}

export interface Dev027RecipientCreateResult {
    idUsuario: number;
}
