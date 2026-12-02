/**
 * Os numeros magicos dos tickets de operacao do gestor.
 *
 * Todos saem do Delphi (`WebServiceRestModulockerApp/Model/Model.Transaction.pas`),
 * que e quem serve estas rotas hoje. Nenhum deles e escolha nossa: sao valores
 * que a fechadura reconhece, e trocar qualquer um invalida o QR Code no
 * equipamento.
 *
 * **O ticket nao vai ao equipamento.** Ele e a credencial que o gestor
 * apresenta, e o modulocker a le e dispara a operacao. Por isso aqui nao ha
 * chamada de rede nenhuma — so leitura de config, registro e geracao.
 *
 * Quem e legado e quem e da plataforma nova define **qual gerador** usa: o
 * parque legado (que conversa pelo ews005) usa cahta, gerado pelo
 * `CahtaTicketService`; o parque novo (pelo ews033) usa ezvault, gerado pelo
 * ews007. Este arquivo e do lado legado.
 */
export class AdminTicketCommand {

    /**
     * `ABERTURA COLUNA` — abre a coluna inteira (`Model.Transaction.pas:9107`).
     *
     * E o desfecho quando a operacao nao mira uma caixa: `ABERTURACOLUNA <> 0`.
     */
    static readonly OPEN_COLUMN = '60';

    /** A entrega comum. E o padrao do `GetQRCode` (`:584`), e nao de gestao. */
    static readonly DELIVERY = '61';

    /**
     * `ABERTURA EMERGENCIAL` — abre uma caixa fora do fluxo normal
     * (`:9102`). O Delphi recusa com 400 quando a `TAG` nao vem.
     */
    static readonly EMERGENCY_BOX = '65';

    /**
     * `ABERTURA SINDICO` — a credencial permanente do sindico (`:9090`).
     *
     * Escolhido quando `PROFILE = 2`, que e o perfil de sindico dentro do
     * `DoIt`. E o comando de perfil do equipamento, e o `DoIt` dele leva
     * `IDMCM`, `IDUSUARIO` e `PROFILE` — nao confundir com o menu de operacao,
     * que e o {@link AdminTicketCommand.ADMIN_MENU}.
     */
    static readonly MANAGER_OPEN = '66';

    /** A coleta de encomendas pelo entregador (`:2857`). */
    static readonly COLLECT = '67';

    /** A abertura emergencial de uma transacao (`:2292`), com acesso unico. */
    static readonly EMERGENCY_TRANSACTION = '0';

    /**
     * As quatro operacoes de gestao, que sao outra familia de comando.
     *
     * O Delphi nao monta ticket nenhum para elas: ele pede a credencial ao
     * proprio equipamento, em `/v1/adminops/openmenu`, `/collect`, `/append` e
     * `/boxresolve` (`Model.Transaction.pas:1024`, `:1369`, `:1713` e `:2049`),
     * e devolve ao app o ticket que voltou de la. Aqui o ticket e montado
     * localmente, e por isso ele tem de trazer o comando que o equipamento
     * associa a cada operacao — `0x70` a `0x73`, e nao os `0x6x` das entregas.
     *
     * O corpo do `DoIt` e o mesmo que o Delphi manda para o `adminops`, que e o
     * que os handlers do equipamento leem: `serialNumber` e `admin` no menu,
     * `transaction` e `expiresAt` nas outras tres.
     */
    static readonly ADMIN_MENU = '70';
    static readonly ADMIN_COLLECT = '71';
    static readonly ADMIN_APPEND = '72';
    static readonly ADMIN_BOX_RESOLVE = '73';

    /** Abertura de box vazio para inspeção; comando `0x74` do equipamento. */
    static readonly INSPECTION_OPEN = '74';
}

/**
 * O `Descr` que acompanha o ticket.
 *
 * O contrato do app tem o campo, e o Delphi o preenche com estes textos
 * (`:9091`, `:9098`, `:9105`). O app nao os le hoje, mas eles saem no wire e
 * mudar o texto muda a resposta publicada.
 */
export class AdminTicketLabel {
    static readonly MANAGER_OPEN = 'ABERTURA SINDICO';
    static readonly EMERGENCY_BOX = 'ABERTURA EMERGENCIAL';
    static readonly OPEN_COLUMN = 'ABERTURA COLUNA';
}

/**
 * A chave de validade de cada operacao em `MLMCMPARAMETER`.
 *
 * O valor e em **minutos** e cai para o padrao de `MCM_PARAM_DEFAULTS` quando a
 * instalacao nao tem a linha — que e o `ISNULL(VALOR, '1800000')` do Delphi.
 */
export class AdminTicketValidityKey {
    static readonly MANAGER_OPEN = 'VALIDITY OPEN MENU ADMIN';
    static readonly COLLECT = 'VALIDITY COLLECT';
    static readonly ADD_ITEM = 'VALIDITY ADD ITEM';
    static readonly BOX_RESOLVE = 'VALIDITY DOOR COMPLETE OR CANCEL OPERATION';
}

/**
 * O aparelho de mentira que o Delphi assina em todo ticket de gestao.
 *
 * Nao ha aparelho por tras destes valores: eles estao escritos no `GetQRCode` e
 * a fechadura os aceita como estao. Trocar qualquer um invalida o QR Code.
 */
export const ADMIN_TICKET_DEVICE = {
    seed: '20374aba07e3df935e0d3128c955551e',
    deviceId: '1373137313',
    userUid: '13f1d90753',
    secretMask: '0900',
    appSeed: '4E5570465541746A3464787344617334',
    phoneUid: '3D37C7996B66',
} as const;

/**
 * O `connID` de onde sai a chave da camada externa do QR Code.
 *
 * O equipamento **nao usa o `CONNID` do proprio aparelho** para ler um QR Code:
 * ele deriva a chave deste valor fixo (`cbsp_manager.c:845`, repetido no
 * `CahtaCrypto::DEFAULT_CONN_ID`). O Delphi mandava o `MLMCM.CONNID` ao gerador
 * externo, o que so funciona onde a coluna guarda justamente este valor.
 */
export const CAHTA_QRCODE_CONN_ID = 'bc:dd:c2:d1:b8:ae';

/**
 * O endereco do `DoIt`, igual em toda a familia (`:7431`).
 *
 * O Delphi tem o `'0'` comentado logo acima e usa `'01'`; ficou como esta la.
 */
export const ADMIN_TICKET_DOIT_ADDRESS = '01';

/** `PROFILE 2` e o perfil de sindico dentro do `DoIt` (`:9083`). */
export const ADMIN_TICKET_MANAGER_PROFILE = 2;

/**
 * Uma abertura so, sem sessao.
 *
 * Os tickets de gestao passam `Access = 1` e `SessionTime = 0` (`:9090` e
 * seguintes) — ao contrario da credencial permanente do sindico, que vale 99
 * aberturas. E o que impede o QR de virar chave reutilizavel.
 */
export const ADMIN_TICKET_ACCESS_COUNT = 1;
export const ADMIN_TICKET_SESSION_TIME = 0;

/** O ticket de gestao vale a qualquer hora, dentro da validade (`:7400`). */
export const ADMIN_TICKET_ALL_DAY_LONG = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
].map((dayOfWeek) => ({ dayOfWeek, timeStart: '00:00', timeEnd: '23:59' }));
