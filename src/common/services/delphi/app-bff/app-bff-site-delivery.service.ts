import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppBffComplementStyle,
    AppBffSiteDelivery,
    AppBffSiteDeliveryFilter,
    AppBffSiteDeliveryReadRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { AppBffStatusService } from "./app-bff-status.service";
import { senhaParaOAparelho } from "../crypto/pickup-password";
import { prazoDeRetirada } from "./prazo-de-retirada";

/**
 * As entregas na visao de condominio, na base legada.
 *
 * Uma consulta serve as duas telas do app do sindico, como no Delphi
 * (`Model/Model.Transaction.pas`):
 *
 * - `TOpenTransaction.getTransactionMCM` — `OpenTransactionMCM` e
 *   `ManagementOpenTransactionMCM`, as entregas de **um** morador;
 * - `TAllOpenTransaction.getAllTransactionMCM` — `AllOpenTransactionMCM` e
 *   `AllOpenTransactionMCMADM`, o condominio **inteiro**.
 *
 * A diferenca entre elas e o recorte por morador e a ordenacao. Nenhuma das duas
 * confere se quem pediu administra o condominio: no legado, token valido mais
 * `IDSITE` bastam. Quem decide isso e o ews044.
 */
@Injectable()
export class AppBffSiteDeliveryService {

    /**
     * Os estados que as telas mostram quando o filtro vem vazio.
     *
     * Sao mais que os da home do morador (`0,4,14`): o sindico ve tambem
     * entrega coletada, cancelada e expirada.
     *
     * **Nos estados que ocupam a caixa, a locacao precisa estar viva.** Status
     * sozinho nao basta: `AGUARDANDO_RETIRADA` com `MLLOCACAO.DHFIM`
     * preenchido e entrega cuja caixa ja voltou para o predio — e
     * provavelmente ja tem outra encomenda dentro.
     *
     * O recorte **nao** alcanca estado fechado: `FINALIZADA` e `CANCELADA` tem
     * locacao encerrada por definicao, e a tela do sindico pode pedi-los no
     * filtro. Cortar por `DHFIM` sem olhar o estado apagaria o historico.
     */
    private static readonly DEFAULT_STATES = [0, 4, 8, 14, 15, 16];

    /**
     * Os estados em que a encomenda **esta dentro da caixa**.
     *
     * `AGUARDANDO_RETIRADA`, `EXPIRADA` e `RENOVACAO EM ANDAMENTO` (`0`, `4` e
     * `14` em `MLSTTRANSACAO`). Nestes, locacao encerrada e contradicao: a
     * caixa foi devolvida ao predio e a entrega ficou orfa.
     */
    private static readonly OCUPAM_A_CAIXA = [0, 4, 14];

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly status: AppBffStatusService,
    ) { }

    async readDeliveries(
        request: AppBffSiteDeliveryReadRequest,
    ): Promise<AppBffSiteDelivery[]> {

        const filter = request?.filter;
        const userId = Number(request?.userId) || 0;

        const parameters: unknown[] = [];

        /** `@0` e sempre o morador: a consulta o usa mesmo no modo condominio. */
        const user = this.bind(parameters, userId);
        const site = this.bind(parameters, String(request?.siteId ?? ''));

        const states = this.inList(parameters, this.statesOf(filter));
        const modulockers = this.modulockerFilter(parameters, filter);
        const boxSizes = this.boxSizeFilter(parameters, filter);
        const search = this.searchFilter(parameters, filter);

        /**
         * A visao por morador so mostra o que e dele: ou a entrega esta
         * enderecada a ele, ou ele e o portador da credencial. A visao do
         * condominio nao restringe.
         */
        const scope = userId
            ? `AND ( T.IDUSUARIODEST = ${user} OR CR.IDUSUARIO = ${user} )`
            : '';

        /**
         * No modo por morador a credencial ja entra restrita a ele, como no
         * Delphi — senao a credencial de um terceiro traria a entrega para a
         * lista errada.
         */
        const credentialJoin = userId
            ? `ON ( CR.IDTRANSACAO = T.IDTRANSACAO AND CR.IDUSUARIO = ${user} )`
            : `ON ( CR.IDTRANSACAO = T.IDTRANSACAO )`;

        const order = userId
            ? 'T.STTRANSACAO DESC, MCM.DSMCM ASC, T.DHTRANSACAO ASC, B.TAG ASC'
            : 'MCM.DSMCM ASC, T.STTRANSACAO DESC, T.DHTRANSACAO ASC, U.NMUSUARIO ASC';

        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                T.IDTRANSACAO, T.STTRANSACAO, T.DHTRANSACAO, T.DTSTTRANSACAO, T.DHVALIDITY, L.DHINICIO, T.OBS,
                MCM.IDMCM, MCM.DSMCM, MCM.CAHTAVALIDITYMIN,
                B.TAG BOX, TB.DESCRICAO BOXSIZE,
                U.NMUSUARIO, U.GUID,
                CASE ISNULL(L.QRCODE, '') WHEN '' THEN CR.PSW ELSE T.PSW END PSW,
                CASE ISNULL(L.QRCODE, '') WHEN '' THEN CR.QRCODE ELSE L.QRCODE END QRCODE,
                CPX.COMPLEMENTOS, CPL.COMPLEMENTOS_EM_LINHAS
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLSTTRANSACAO ST WITH(NOLOCK) ON ( T.STTRANSACAO = ST.IDSTTRANSACAO )
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLTAMANHOBOX TB WITH(NOLOCK) ON ( B.IDTAMANHOBOX = TB.IDTAMANHOBOX )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = MCM.IDINSTALL )
                JOIN MLUSUARIO U WITH(NOLOCK) ON ( T.IDUSUARIODEST = U.IDUSUARIO )
                LEFT JOIN MLCREDENCIAL CR WITH(NOLOCK) ${credentialJoin}
                OUTER APPLY (
                    SELECT STUFF((
                        SELECT ' ' + X.PARTE
                        FROM (
                            SELECT DISTINCT
                                CP.ORDEM,
                                UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(CP.VLCOMPLEMENTO) PARTE
                            FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                                JOIN MLCOMPLEMENTO CP WITH(NOLOCK)
                                    ON ( CP.IDENDERECO = UE.IDENDERECO )
                                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK)
                                    ON ( TC.IDTIPOCOMPLEMENTO = CP.IDTIPOCOMPLEMENTO )
                            WHERE UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = M.IDMCM
                        ) X
                        ORDER BY X.ORDEM
                        FOR XML PATH(''), TYPE
                    ).value('.', 'NVARCHAR(MAX)'), 1, 1, '') COMPLEMENTOS
                ) CPX
                OUTER APPLY (
                    SELECT STUFF((
                        SELECT CHAR(13) + CHAR(10) + X.PARTE
                        FROM (
                            SELECT DISTINCT
                                CP.ORDEM,
                                UPPER(TC.DSCOMPLEMENTO) + ' : ' + UPPER(CP.VLCOMPLEMENTO) PARTE
                            FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                                JOIN MLCOMPLEMENTO CP WITH(NOLOCK)
                                    ON ( CP.IDENDERECO = UE.IDENDERECO )
                                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK)
                                    ON ( TC.IDTIPOCOMPLEMENTO = CP.IDTIPOCOMPLEMENTO )
                            WHERE UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = M.IDMCM
                        ) X
                        ORDER BY X.ORDEM
                        FOR XML PATH(''), TYPE
                    ).value('.', 'NVARCHAR(MAX)'), 1, 2, '') COMPLEMENTOS_EM_LINHAS
                ) CPL
            WHERE I.IDSITE = ${site}
              AND T.STTRANSACAO IN (${states})
              AND ( L.DHFIM IS NULL OR T.STTRANSACAO NOT IN (${AppBffSiteDeliveryService.OCUPAM_A_CAIXA.join(', ')}) )
              AND EXISTS (
                    SELECT 1 FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                        JOIN MLCOMPLEMENTO CP WITH(NOLOCK) ON ( CP.IDENDERECO = UE.IDENDERECO )
                    WHERE UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = M.IDMCM
              )
              ${scope}
              ${modulockers}
              ${boxSizes}
              ${search}
            ORDER BY ${order}
        `, parameters);

        const appVersion = await this.status.appVersionOf(request?.requesterId);

        return this.oneRowPerDelivery(rows ?? [])
            /**
             * A lista ADM do Delphi (`getAllTransactionMCMADM`) descarta a entrega
             * cuja senha crua sai vazia (`if passw = '' then lTransaction := nil`),
             * decidindo pela primeira linha de cada `IDTRANSACAO`, como aqui.
             */
            .filter((row) => !request?.skipWithoutPassword || String(row.PSW ?? '') !== '')
            .map((row) => this.toDelivery(row, appVersion, request?.complementStyle));
    }

    /**
     * Uma entrega por linha.
     *
     * Sem o recorte por morador, a mesma entrega volta uma vez por credencial
     * emitida. O Delphi resolve isso varrendo o cursor e ignorando a repeticao
     * do `IDTRANSACAO`; como a ordenacao ja agrupa, vale o mesmo aqui.
     */
    private oneRowPerDelivery(rows: Record<string, unknown>[]): Record<string, unknown>[] {

        const seen = new Set<string>();

        return rows.filter((row) => {
            const id = String(row.IDTRANSACAO);

            if (seen.has(id)) return false;

            seen.add(id);

            return true;
        });
    }

    private toDelivery(
        row: Record<string, unknown>,
        appVersion: string,
        complementStyle?: AppBffComplementStyle,
    ): AppBffSiteDelivery {

        return {
            id: String(row.IDTRANSACAO),
            ticket: String(row.QRCODE ?? ''),
            /** Cifrada com a chave do cofre; quem a traduz e o ews044. */
            /**
             * Cifrada para o aparelho do **destinatario**, e nao para o de quem
             * pediu: o sindico nao abre a senha do morador, e nenhuma tela dele
             * a mostra. A traducao e a mesma do `getTransaction` do Delphi, e
             * mora aqui porque a ChaveBox e deste lado.
             */
            password: senhaParaOAparelho(
                String(row.PSW ?? ''),
                String(row.GUID ?? ''),
            ),
            modulockerId: String(row.IDMCM ?? ''),
            /** Sem o prefixo da instalacao: estas telas mostram so o `DSMCM`. */
            modulockerDescription: String(row.DSMCM ?? ''),
            box: String(row.BOX ?? ''),
            boxSize: String(row.BOXSIZE ?? ''),
            status: this.status.translate(row.STTRANSACAO, appVersion),
            /** Nao ha entrega de entregador nestas telas: o tipo e sempre comum. */
            kind: '1',
            /**
             * `labelled-lines` e o `ManagementOpenTransactionMCM` do Delphi:
             * `ROTULO : VALOR`, um por linha (`getManagementTransactionMCM`).
             */
            complements: String(
                (complementStyle === 'labelled-lines' ? row.COMPLEMENTOS_EM_LINHAS : row.COMPLEMENTOS) ?? '',
            ),
            usedBy: '',
            /** O `OBS` da transacao, que as tres listas do sindico mandam no Delphi. */
            notes: String(row.OBS ?? ''),
            recipientName: String(row.NMUSUARIO ?? ''),
            recipientDeviceKey: String(row.GUID ?? ''),
            /**
             * `MLLOCACAO.DHINICIO`, como as quatro listas do `origin/devel` do Delphi
             * (`getManagementTransactionMCM`, `getTransactionMCM`,
             * `getAllTransactionMCM` e a ADM); a leitura por `DHCOMM` esta comentada la.
             */
            createdAt: this.toIso(row.DHINICIO),
            updatedAt: this.toIso(row.DTSTTRANSACAO),
            expiresAt: prazoDeRetirada(row.DHVALIDITY, row.DHTRANSACAO, Number(row.CAHTAVALIDITYMIN ?? 0)),
        };
    }

    private statesOf(filter?: AppBffSiteDeliveryFilter): number[] {

        const chosen = (filter?.status ?? [])
            .map((state) => Number(state))
            .filter((state) => Number.isInteger(state));

        return chosen.length ? chosen : AppBffSiteDeliveryService.DEFAULT_STATES;
    }

    private modulockerFilter(
        parameters: unknown[],
        filter?: AppBffSiteDeliveryFilter,
    ): string {

        const ids = (filter?.modulockerIds ?? [])
            .map((id) => Number(id))
            .filter((id) => Number.isInteger(id) && id > 0);

        if (!ids.length) return '';

        return `AND MCM.IDMCM IN (${this.inList(parameters, ids)})`;
    }

    private boxSizeFilter(parameters: unknown[], filter?: AppBffSiteDeliveryFilter): string {

        const sizes = (filter?.boxSizes ?? [])
            .map((size) => String(size ?? '').trim())
            .filter((size) => size.length > 0);

        if (!sizes.length) return '';

        return `AND TB.DESCRICAO IN (${this.inList(parameters, sizes)})`;
    }

    /**
     * A busca livre da tela.
     *
     * Casa com o nome do morador, com o complemento de endereco e com a
     * observacao da entrega; quando o texto e um numero, casa tambem com o
     * inicio do identificador da entrega e com a caixa exata. E o criterio do
     * Delphi mais a observacao — e la o texto ia concatenado no SQL, e aqui vai
     * como parametro.
     */
    private searchFilter(parameters: unknown[], filter?: AppBffSiteDeliveryFilter): string {

        const search = String(filter?.search ?? '').trim();

        if (!search) return '';

        const like = this.bind(parameters, `%${search}%`);
        const prefix = this.bind(parameters, `${search}%`);

        const conditions = [
            `U.NMUSUARIO LIKE ${like}`,
            `EXISTS (
                SELECT 1 FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                    JOIN MLCOMPLEMENTO CP WITH(NOLOCK) ON ( CP.IDENDERECO = UE.IDENDERECO )
                WHERE UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = M.IDMCM
                  AND CP.VLCOMPLEMENTO LIKE ${like}
            )`,
            `T.OBS LIKE ${like}`,
        ];

        const asNumber = Number(search);

        if (Number.isInteger(asNumber)) {
            conditions.push(`CONVERT(VARCHAR(20), T.IDTRANSACAO) LIKE ${prefix}`);
            conditions.push(`B.TAG = ${this.bind(parameters, asNumber)}`);
        }

        return `AND ( ${conditions.join(' OR ')} )`;
    }

    private inList(parameters: unknown[], values: unknown[]): string {
        return values.map((value) => this.bind(parameters, value)).join(', ');
    }

    private bind(parameters: unknown[], value: unknown): string {

        parameters.push(value);

        return `@${parameters.length - 1}`;
    }

    private toIso(value: unknown): string {
        return value ? new Date(value as string).toISOString() : '';
    }
}
