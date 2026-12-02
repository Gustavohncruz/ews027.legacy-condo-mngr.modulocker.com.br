import { AppResidentComplement } from "../app-activation/app-activation.interface";

/**
 * O `login_mobile` do app, do lado da plataforma nova.
 *
 * O app manda Basic e um header `newuser`, e o par muda de significado conforme
 * ele — e essa e a unica diferenca entre os dois caminhos:
 *
 * | `newuser` | usuario | senha |
 * |---|---|---|
 * | `0` (ou ausente) | o `guid` do morador | o id do morador |
 * | `1` | `sha256(telefone + codigo)` | o telefone |
 *
 * O primeiro e o login de quem ja se cadastrou; o segundo e o da instalacao
 * nova, logo depois do SMS, e vale so enquanto o codigo estiver na janela do
 * condominio.
 */
export interface AppLoginRequest {
    /** `true` quando o app mandou `newuser: 1`. */
    newUser: boolean;
    username: string;
    password: string;
}

/**
 * Quem entrou.
 *
 * `residentId` vazio no caminho da instalacao nova quer dizer que o telefone
 * ainda nao tem morador: o codigo confere, o cadastro e que nao terminou. O app
 * segue para a tela de complementos, e nao para a home.
 *
 * `managedCondoIds` sai preenchido quando o mesmo telefone tambem e gestor. A
 * juncao entre as duas identidades e o telefone, e nada no app de gestao altera
 * o cadastro do gestor — ele e credencial de acesso e autoria no log.
 */
export interface AppLoginResult {
    phone: string;
    residentId?: string;
    /** O `idx` da conta no ews034. Ver a nota no fim do arquivo. */
    residentIdx?: number;
    /**
     * O `MLUSUARIO.IDUSUARIO` desta pessoa — **o `IDUSUARIO` que o app
     * carrega**, nas duas plataformas. Ausente enquanto o legado ainda nao
     * conhece a conta.
     */
    mlUsuarioIdx?: number;

    /** `true` quando o cadastro ja foi finalizado pelo app. Ver o check. */
    finished?: boolean;
    /** Os complementos do morador, com id proprio, quando ja ha conta. */
    complements?: AppResidentComplement[];
    /** Condominios em que a pessoa e moradora. */
    condoIds: string[];
    /** Condominios que a pessoa administra, se for gestora. */
    managedCondoIds: string[];
    isManager: boolean;
    /** So no caminho da instalacao nova: o condominio do QRCode. */
    activationCondoId?: string;
    activationModulockerId?: string;
    /** O `IDMCM` do QRCode, para o app seguir o cadastro. */
    activationModulockerIdx?: number;
}

export interface AppEnsureGuidRequest {
    residentId: string;
}

/**
 * A chave de dados do morador — 64 hexadecimais.
 *
 * E ela que cifra a senha de retirada que sai para o aparelho. A cifra e feita
 * na leitura, com a chave do momento, entao trocar a chave nao invalida
 * credencial nenhuma: o aparelho que a recebeu le as encomendas de novo.
 */
export interface AppEnsureGuidResult {
    guid: string;
}

export interface AppRenewGuidRequest {
    residentId: string;
}

/**
 * A chave nova, a mesma dos dois lados.
 *
 * E o `UpdateGUID` do Delphi (`PATCH clientUser/{id}`, passo do cadastro que
 * vem antes do `PUT clientUserApp`): o recadastro — reinstalacao, aparelho
 * novo — sorteia outra chave, e o `login_mobile` com a do aparelho antigo passa
 * a ser recusado. Quem sorteia e o legado, que e o dono da chave; a conta daqui
 * adota a que ele devolver.
 */
export interface AppRenewGuidResult {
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
