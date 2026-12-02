/**
 * O `PUT /api_mobile/clientUserApp` do app, do lado legado.
 *
 * O Delphi le o corpo campo a campo, com `try/except` por campo
 * (`Controller.ClientUser.pas:2617`): ausente vira vazio ou zero, e so
 * `IDUSUARIO`, `NMUSUARIO` e `TELEFONE` sao obrigatorios. O mesmo vale aqui — o
 * que o app nao mandou nao apaga o que esta gravado.
 *
 * Os nomes sao os das colunas do `MLUSUARIO`, e nao os do fio: quem traduz do
 * `CADEIRANTE`/`RECEIVEINCOMMONBOXES` do contrato do app e o ews044.
 */
/**
 * Um complemento de endereco do morador.
 *
 * `idComplemento` maior que zero **atualiza** a linha do `MLCOMPLEMENTO`; zero
 * ou ausente **insere** uma nova em `idEndereco`. E a mesma bifurcacao do
 * `TclientUserApp.Update` (`Model.clientUser.pas:5595`), e ela existe porque as
 * linhas vazias ja foram criadas no `ews027_appActivationStart` — o cadastro
 * normal cai sempre no primeiro caso.
 */
export interface AppUserSaveComplement {
    idComplemento: number;
    idEndereco: number;
    idTipoComplemento: number;
    value: string;
}

export interface AppUserSaveMcm {
    idMcm: number;
    complements: AppUserSaveComplement[];
}

export interface AppUserSaveRequest {
    idUsuario: number;
    name: string;
    phone: string;
    appOS?: string;
    appVersion?: string;
    firebaseToken?: string;
    /** `FLCADEIRANTE`. */
    isHandicap?: boolean;
    /** `FLRECEIVEINCOMMONBOXES`. */
    receiveInCommonBoxes?: boolean;
    notes?: string;

    /**
     * Os vinculos que o app mandou.
     *
     * **Lista vazia e legitima**, e nao falta de dado: no cadastro novo o
     * vinculo e os complementos ja foram criados no
     * `ews027_appActivationStart`, e o app manda `MCMLIST: []`.
     */
    mcmList: AppUserSaveMcm[];
}

/**
 * O GUID que o app guarda no armazenamento seguro.
 *
 * Quem o gerou foi o `ews027_appRenewGuid`, que o app chama **antes** deste
 * passo; aqui ele so volta. Sem essa resposta o app nao abre nenhuma senha de
 * retirada.
 */
export interface AppUserSaveResult {
    guid: string;
}
