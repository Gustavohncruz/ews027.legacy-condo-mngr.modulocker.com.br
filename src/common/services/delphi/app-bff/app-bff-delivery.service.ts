import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppBffDelivery,
    AppBffDeliveryReadRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { AppBffStatusService } from "./app-bff-status.service";
import { senhaParaOAparelho } from "../crypto/pickup-password";
import { prazoDeRetirada } from "./prazo-de-retirada";

/**
 * As entregas em aberto do app mobile, na base legada.
 *
 * Reproduz o `SQL_TRANSACTION` do Delphi
 * (`Model/Model.Transaction.pas`, `TOpenTransaction.getTransaction`), que serve
 * o `GET /api_mobile/OpenTransaction/{id}` — a lista que o morador ve na home e
 * de onde ele abre o QR Code e a senha de retirada.
 */
@Injectable()
export class AppBffDeliveryService {

    private readonly logger = new Logger(AppBffDeliveryService.name);

    /**
     * Os estados de transacao que o app enxerga.
     *
     * `AGUARDANDO_RETIRADA`, `EXPIRADA`, `FINALIZADA`,
     * `APROVACAO_PENDENTE_BOX_ABERTO`, `CANCELADA PELO BACKOFFICE` e `COLETADA`
     * em `MLSTTRANSACAO`. **Nao e o `IN (0,4,14)` do `SQL_TRANSACTION` do
     * Delphi**, e as listas do sindico tem os estados delas.
     */
    private static readonly OPEN_STATES = [0, 4, 5, 8, 12, 13];

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly status: AppBffStatusService,
    ) { }

    /**
     * A consulta e uma uniao de dois casos, e nao um filtro so:
     *
     * 1. **Credencial de terceiro** — a entrega tem linha em `MLCREDENCIAL` e
     *    quem retira e o portador (`CR.IDUSUARIO`). Aqui o QR e a senha saem das
     *    colunas `CR*`, e nao das da transacao.
     * 2. **Entrega direta** — enderecada ao proprio usuario
     *    (`T.IDUSUARIODEST`), sem credencial nenhuma.
     *
     * Nos dois casos **a senha pertence a quem pediu**: no primeiro porque o
     * filtro e `CR.IDUSUARIO = usuario`, no segundo porque e o destinatario. Por
     * isso cada ramo traz o GUID do usuario daquele lado (`DEVICEKEY`), e a
     * senha sai daqui ja cifrada para o aparelho dele — o ews044 nao precisa
     * saber de qual ramo veio, nem ter a ChaveBox.
     */
    async readDeliveries(request: AppBffDeliveryReadRequest): Promise<AppBffDelivery[]> {

        const userId = Number(request.userId);

        const rows = await this.dataSource.query(`
            SELECT
                T.IDTRANSACAO, MCM.DSMCM, B.TAG BOX, T.DHTRANSACAO, T.DTSTTRANSACAO,
                T.STTRANSACAO, T.ENTREGADOR, T.DELIVERYMODE, MCM.CAHTAVALIDITYMIN, T.DHVALIDITY, T.OBS,
                CR.PSW CRPSW, CR.QRCODE CRQRCODE, L.QRCODE, T.PSW,
                USER_CR.GUID DEVICEKEY,
                USER_CR.NMUSUARIO CRNOME, I.DSINSTALL, ISNULL(P.VALOR, '0') NEWAPP
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = MCM.IDINSTALL )
                LEFT JOIN MLMCMPARAMETER P WITH(NOLOCK)
                    ON ( P.IDMCM = MCM.IDMCM AND P.CHAVE = 'NEW APP' )
                LEFT JOIN MLCREDENCIAL CR WITH(NOLOCK) ON ( CR.IDTRANSACAO = T.IDTRANSACAO )
                LEFT JOIN MLUSUARIO USER_CR WITH(NOLOCK) ON ( CR.IDUSUARIO = USER_CR.IDUSUARIO )
            WHERE CR.IDUSUARIO = @0
              AND ( T.ENTREGADOR = 1 OR T.DELIVERYMODE = 1 )
              AND T.STTRANSACAO IN (${AppBffDeliveryService.OPEN_STATES.join(', ')})

            UNION ALL

            SELECT
                T.IDTRANSACAO, MCM.DSMCM, B.TAG BOX, T.DHTRANSACAO, T.DTSTTRANSACAO,
                T.STTRANSACAO, T.ENTREGADOR, T.DELIVERYMODE, MCM.CAHTAVALIDITYMIN, T.DHVALIDITY, T.OBS,
                NULL CRPSW, NULL CRQRCODE, L.QRCODE, T.PSW,
                U.GUID DEVICEKEY,
                NULL CRNOME, I.DSINSTALL, ISNULL(P.VALOR, '0') NEWAPP
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = MCM.IDINSTALL )
                LEFT JOIN MLMCMPARAMETER P WITH(NOLOCK)
                    ON ( P.IDMCM = MCM.IDMCM AND P.CHAVE = 'NEW APP' )
                LEFT JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = T.IDUSUARIODEST )
            WHERE T.IDUSUARIODEST = @0
              AND ( ISNULL(T.ENTREGADOR, 0) = 0 OR T.ENTREGADOR = 2 )
              AND T.STTRANSACAO IN (${AppBffDeliveryService.OPEN_STATES.join(', ')})
              AND T.IDTRANSACAO NOT IN (
                    SELECT C.IDTRANSACAO FROM MLCREDENCIAL C WITH(NOLOCK)
                    WHERE C.IDTRANSACAO = T.IDTRANSACAO
              )
        `, [userId]);

        const appVersion = await this.status.appVersionOf(request.requesterId);

        return (rows ?? []).map((row) => this.toDelivery(row, appVersion));
    }

    private toDelivery(row: Record<string, unknown>, appVersion: string): AppBffDelivery {

        /**
         * Credencial de terceiro usa as colunas `CR*`. E o mesmo `AuxField` do
         * Delphi: com credencial, QR e senha sao os do portador.
         */
        const isCredential =
            Number(row.ENTREGADOR ?? 0) === 1 || Number(row.DELIVERYMODE ?? 0) === 1;

        return {
            id: String(row.IDTRANSACAO),
            ticket: String((isCredential ? row.CRQRCODE : row.QRCODE) ?? ''),
            /**
             * Sai **ja cifrada com a chave do aparelho de quem pediu**, como o
             * `TOpenTransaction.getTransaction` do Delphi faz: ele decifra com a
             * ChaveBox e recifra com o `U.GUID` que a propria consulta trouxe.
             *
             * A traducao mora aqui, e nao no ews044, porque a ChaveBox e deste
             * lado — o BFF precisaria recebe-la por configuracao, e sem ela
             * devolvia senha vazia sem nada quebrar.
             */
            password: senhaParaOAparelho(
                String((isCredential ? row.CRPSW : row.PSW) ?? ''),
                String(row.DEVICEKEY ?? ''),
            ),
            modulockerDescription: this.modulockerDescription(row),
            box: String(row.BOX ?? ''),
            boxSize: '',
            status: this.status.translate(row.STTRANSACAO, appVersion),
            /** `4` e entrega de entregador; `1`, entrega comum. */
            kind: Number(row.ENTREGADOR ?? 0) === 1 ? '4' : '1',
            complements: '',
            usedBy: String(row.CRNOME ?? ''),
            /**
             * A descricao da encomenda, que o app mostra no cartao.
             *
             * Quem escreve `MLTRANSACAO.OBS` e a plataforma nova, ao replicar a
             * entrega para ca (`ews006` → `transactionInsert`); o Delphi nunca
             * escreveu nem leu esta coluna, e por isso a leitura dele deixava o
             * campo vazio. Aqui ela volta: o dado existe e e do morador.
             */
            notes: String(row.OBS ?? ''),
            createdAt: this.toIso(row.DHTRANSACAO),
            updatedAt: this.toIso(row.DTSTTRANSACAO),
            expiresAt: prazoDeRetirada(row.DHVALIDITY, row.DHTRANSACAO, Number(row.CAHTAVALIDITYMIN ?? 0)),
        };
    }

    /**
     * Onde a encomenda esta, como o app mostra: `Condominio - Locker`, com o
     * separador do Delphi (`DSINSTALL + ' - ' + DSMCM`, `Model.Transaction.pas`).
     *
     * O morador pode ter encomenda em mais de um condominio na mesma lista, e o
     * nome do locker sozinho (`Portaria`, `SALA DE ENCOMENDAS`) nao diz em qual
     * predio ela esta. E o mesmo formato que a plataforma nova passou a usar, e
     * o mesmo que o WhatsApp ja mandava.
     *
     * **Uma mudanca em relacao ao Delphi**, pedida pelo dono do produto: o
     * prefixo saia so quando o parametro `NEW APP` daquele modulocker era
     * diferente de zero (o `APPNEW` de la). Agora o condominio vem sempre — a
     * lista unida das duas plataformas nao teria como ficar coerente se metade
     * dela dependesse de um parametro por equipamento. O separador voltou a ser
     * o do Delphi (decisao de 29/09/2026).
     *
     * O `JOIN` com `MLINSTALL` e frouxo de proposito: no Delphi ele e restritivo
     * e esconde a entrega de modulocker sem instalacao. Preferimos mostrar a
     * entrega sem o prefixo a fazer a home do morador ficar vazia.
     */
    private modulockerDescription(row: Record<string, unknown>): string {

        const name = String(row.DSMCM ?? '');
        const site = String(row.DSINSTALL ?? '');

        if (!site) return name;

        return name ? `${site} - ${name}` : site;
    }

    private toIso(value: unknown): string {
        return value ? new Date(value as string).toISOString() : '';
    }
}
