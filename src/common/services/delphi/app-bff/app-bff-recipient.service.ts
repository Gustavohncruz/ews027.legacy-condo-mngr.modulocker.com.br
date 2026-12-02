import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppBffMembership,
    AppBffComplement,
    AppBffRecipient,
    AppBffRecipientSearchRequest,
    AppBffRecipientSearchResult,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * A busca de destinatarios do app do sindico, na base legada.
 *
 * Reproduz o `TClientUserNewApp` do Delphi (`Model/Model.clientUser.pas`), que
 * serve as duas formas do `PATCH /api_mobile/userSearchApp/0` — a de contagem,
 * quando o app pede so o total, e a paginada.
 *
 * ## Sobre a tabela temporaria do original
 *
 * O Delphi monta `#tabela` com `SELECT ... INTO`, pagina em cima dela e depois
 * a le de novo para calcular a contagem de encomendas, terminando com
 * `DROP TABLE`. Aqui isso vira um CTE.
 *
 * Nao e preferencia: `#tabela` vive na **conexao**, e o TypeORM trabalha com
 * pool. As duas consultas do original podem cair em conexoes diferentes, e ai a
 * segunda nao acha a tabela — falha intermitente, sob carga, dificil de
 * reproduzir. O CTE faz o mesmo em uma consulta so e some com o problema.
 *
 * A semantica esta preservada: pagina primeiro, conta encomenda depois, e a
 * ordem continua sendo `ENCOMENDA, NMUSUARIO, STAPP`.
 */
@Injectable()
export class AppBffRecipientService {

    private readonly logger = new Logger(AppBffRecipientService.name);

    /**
     * Os estados de transacao que contam como encomenda do destinatario.
     *
     * Note que **nao sao os mesmos** de `OpenTransaction`, que usa `(0,4,14)`:
     * a lista do sindico inclui tambem 8, 15 e 16. E do original, e mexer aqui
     * muda a contagem que aparece ao lado de cada morador.
     */
    private static readonly DELIVERY_STATES = [0, 4, 8, 14, 15, 16];

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async search(request: AppBffRecipientSearchRequest): Promise<AppBffRecipientSearchResult> {

        const mcmIds = this.numericList(request.siteIds);

        if (!mcmIds.length) return { total: 0, recipients: [] };

        const total = await this.count(request, mcmIds);

        /**
         * Quantidade zero e a primeira chamada da tela, que so quer o total —
         * o app usa isso para dimensionar a lista antes de paginar.
         */
        if (!request.quantity) return { total, recipients: [] };

        return { total, recipients: await this.page(request, mcmIds) };
    }

    private async count(
        request: AppBffRecipientSearchRequest,
        mcmIds: number[],
    ): Promise<number> {

        const { sql, parameters } = this.candidates(request, mcmIds);

        const rows = await this.dataSource.query(
            `SELECT COUNT(*) QTD FROM ( ${sql} ) CANDIDATOS`,
            parameters,
        );

        return Number(rows?.[0]?.QTD ?? 0);
    }

    private async page(
        request: AppBffRecipientSearchRequest,
        mcmIds: number[],
    ): Promise<AppBffRecipient[]> {

        const { sql, parameters } = this.candidates(request, mcmIds);
        const mcmList = this.inList(mcmIds, parameters.length);
        const states = AppBffRecipientService.DELIVERY_STATES.join(', ');

        const offset = parameters.length + mcmIds.length;

        /**
         * A marca de "tem encomenda" e calculada para **todo** candidato, e nao
         * so para a pagina: e ela que ordena a lista, entao nao da para paginar
         * antes. Por isso ela e um `EXISTS`, e nao a contagem — o `EXISTS` para
         * na primeira linha que achar, e a contagem exata so e feita depois, ja
         * sobre as vinte linhas que a tela mostra.
         *
         * Com `COUNT(DISTINCT)` aqui, um condominio de 560 destinatarios levava
         * mais de 10s e estourava o tempo do barramento.
         *
         * A contagem exata, essa sim, vem de **duas buscas somadas** e nao de um
         * `OR`. Juntar destinatario e portador de credencial com `OR` sobre um
         * `LEFT JOIN` impede o uso de indice: o SQL Server varre transacao e
         * credencial inteiras para **cada linha da pagina**. Medido no dev, com
         * 561 destinatarios, a pagina de 15 levava 84s — o barramento corta em
         * 10s, e era esse o erro que a tela do sindico recebia. O `UNION` dos
         * dois caminhos devolve a mesma contagem, porque ele proprio elimina a
         * transacao que aparece nos dois lados, e cai para menos de 3s.
         */
        const rows = await this.dataSource.query(`
            WITH CANDIDATOS AS ( ${sql} ),
            PAGINA AS (
                SELECT
                    U.IDUSUARIO, U.NMUSUARIO, U.TELEFONE, U.IDSTAPP,
                    CASE U.IDSTAPP WHEN 2 THEN 1 WHEN 1 THEN 2 ELSE 3 END STAPP,
                    CASE WHEN EXISTS (
                        SELECT 1
                        FROM MLTRANSACAO T WITH(NOLOCK)
                            JOIN MLLOCACAO L WITH(NOLOCK)
                                ON ( L.IDTRANSACAO = T.IDTRANSACAO )
                               AND ( T.IDUSUARIODEST = U.IDUSUARIO )
                        WHERE T.STTRANSACAO IN (${states}) AND L.IDMCM IN (${mcmList})
                    ) THEN 1 ELSE 2 END ENCOMENDA
                FROM MLUSUARIO U WITH(NOLOCK)
                WHERE U.IDUSUARIO IN ( SELECT IDUSUARIO FROM CANDIDATOS )
            )
            SELECT PAGINA.*, (
                SELECT COUNT(*) FROM (
                    SELECT T.IDTRANSACAO
                    FROM MLTRANSACAO T WITH(NOLOCK)
                        JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDTRANSACAO = T.IDTRANSACAO )
                        JOIN MLBOX B WITH(NOLOCK) ON ( L.IDBOX = B.IDBOX )
                        JOIN MLUNIDADELOGICA UL WITH(NOLOCK)
                            ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                        JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                    WHERE T.STTRANSACAO IN (${states})
                      AND MD.IDMCM IN (${mcmList})
                      AND T.IDUSUARIODEST = PAGINA.IDUSUARIO

                    UNION

                    SELECT T.IDTRANSACAO
                    FROM MLTRANSACAO T WITH(NOLOCK)
                        JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDTRANSACAO = T.IDTRANSACAO )
                        JOIN MLBOX B WITH(NOLOCK) ON ( L.IDBOX = B.IDBOX )
                        JOIN MLUNIDADELOGICA UL WITH(NOLOCK)
                            ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                        JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                        JOIN MLCREDENCIAL C WITH(NOLOCK) ON ( T.IDTRANSACAO = C.IDTRANSACAO )
                    WHERE T.STTRANSACAO IN (${states})
                      AND MD.IDMCM IN (${mcmList})
                      AND C.IDUSUARIO = PAGINA.IDUSUARIO
                ) TX
            ) QTD
            FROM PAGINA
            ORDER BY ENCOMENDA, NMUSUARIO, STAPP
            OFFSET @${offset} ROWS FETCH NEXT @${offset + 1} ROWS ONLY
        `, [...parameters, ...mcmIds, request.offset, request.quantity]);

        const linhas = rows ?? [];

        /**
         * Os complementos saem numa ida so, e nao uma por destinatario.
         *
         * Eram 15 consultas para montar uma pagina de 15 — cada uma repetindo os
         * mesmos `JOIN`. Buscando a pagina inteira de uma vez, a ida ao banco
         * deixa de crescer com o tamanho da pagina.
         */
        const ids = linhas.map((row) => Number(row.IDUSUARIO));
        const porUsuario = await this.readComplementsOf(ids, mcmIds);

        /**
         * As instalacoes tambem: eram uma consulta por destinatario e mais uma
         * por instalacao dele — umas 30 idas para uma pagina de 15, e a pagina
         * levava 3 s contra 0,9 s do Delphi (dev, 30/09/2026).
         */
        const sitesPorUsuario = await this.readSitesOf(ids, mcmIds);

        return linhas.map((row) => this.toRecipient(
            row,
            porUsuario.get(Number(row.IDUSUARIO)) ?? [],
            sitesPorUsuario.get(Number(row.IDUSUARIO)) ?? [],
        ));
    }

    /**
     * Os candidatos da busca.
     *
     * Uniao de dois casos, como no original: quem tem vinculo em estado 0, 3 ou
     * nulo, e quem esta em estado 2 mas **tem encomenda em aberto** naqueles
     * modulockers. O segundo existe para o morador desativado com encomenda
     * pendente nao sumir da tela do sindico antes de retirar.
     *
     * O termo bate em nome, telefone e valor de complemento — e assim que o
     * sindico acha alguem por "apartamento 101".
     */
    private candidates(
        request: AppBffRecipientSearchRequest,
        mcmIds: number[],
    ): { sql: string; parameters: unknown[] } {

        const like = `%${request.search ?? ''}%`;
        const parameters: unknown[] = [like];

        const mcmList = this.inList(mcmIds, parameters.length);
        parameters.push(...mcmIds);

        const appStatus = this.numericList(request.appStatus);
        const statusFilter = appStatus.length
            ? `AND U.IDSTAPP IN (${this.inList(appStatus, parameters.length)})`
            : '';

        if (appStatus.length) parameters.push(...appStatus);

        const termo = `( U.NMUSUARIO LIKE @0 OR U.TELEFONE LIKE @0 OR CP.VLCOMPLEMENTO LIKE @0 )`;

        const sql = `
            SELECT DISTINCT U.IDUSUARIO
            FROM MLUSUARIO U
                JOIN MLUSUARIO_MLENDERECO UE
                    ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM IN (${mcmList}) )
                JOIN MLENDERECO E ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLCOMPLEMENTO CP ON ( E.IDENDERECO = CP.IDENDERECO )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU
                    ON ( GU.IDUSUARIO = U.IDUSUARIO
                         AND ( GU.STUSUARIO = 0 OR GU.STUSUARIO = 3 OR GU.STUSUARIO IS NULL ) )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
            WHERE ${termo} AND MD.IDMCM IN (${mcmList}) ${statusFilter}

            UNION

            SELECT DISTINCT U.IDUSUARIO
            FROM MLUSUARIO U
                JOIN MLUSUARIO_MLENDERECO UE
                    ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM IN (${mcmList}) )
                JOIN MLENDERECO E ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLCOMPLEMENTO CP ON ( E.IDENDERECO = CP.IDENDERECO )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU
                    ON ( GU.IDUSUARIO = U.IDUSUARIO AND GU.STUSUARIO = 2 )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDMCM = MD.IDMCM )
                JOIN MLTRANSACAO T WITH(NOLOCK)
                    ON ( T.STTRANSACAO IN (${AppBffRecipientService.DELIVERY_STATES.join(', ')})
                         AND L.IDTRANSACAO = T.IDTRANSACAO
                         AND T.IDUSUARIODEST = U.IDUSUARIO )
            WHERE ${termo} AND MD.IDMCM IN (${mcmList}) ${statusFilter}
        `;

        return { sql, parameters };
    }

    private toRecipient(
        row: Record<string, unknown>,
        complements: AppBffComplement[],
        sites: AppBffRecipient['sites'],
    ): AppBffRecipient {

        return {
            id: String(row.IDUSUARIO),
            name: String(row.NMUSUARIO ?? ''),
            phone: String(row.TELEFONE ?? ''),
            deliveryCount: Number(row.QTD ?? 0),
            /** O app le como numero; e o `IDSTAPP` do legado, sem traducao. */
            appStatus: Number(row.IDSTAPP ?? 0),
            complements,
            sites,
        };
    }

    /**
     * As instalacoes do destinatario, com os modulockers de cada uma.
     *
     * E o `INSTALACOES` do contrato, e o app do sindico faz
     * `INSTALACOES[0].MCMS[0]` sem conferir: lista vazia **quebra a tela**.
     *
     * Sao as duas passagens do original (`SQL_INSTALL` e `SQL_MCMS` em
     * `Model/Model.clientUser.pas`), na mesma ordem: primeiro os sites em que o
     * morador tem vinculo dentro dos modulockers filtrados, depois os
     * modulockers de cada site. O segundo filtro tambem e do original — o
     * `MLGRUPOUSUARIO_MLUSUARIO` entra com `STUSUARIO IN (0,2,3)` ou nulo, e
     * modulocker em que o morador nao esta nesses estados nao aparece.
     */
    private async readSitesOf(
        userIds: number[],
        mcmIds: number[],
    ): Promise<Map<number, AppBffRecipient['sites']>> {

        const porUsuario = new Map<number, AppBffRecipient['sites']>();

        if (!userIds.length) return porUsuario;

        const usuarios = this.inList(userIds, 0);
        const mcmList = this.inList(mcmIds, userIds.length);

        const instalacoes = await this.dataSource.query(`
            SELECT DISTINCT GRUS.IDUSUARIO, I.IDSITE, I.DSINSTALL, I.IDINSTALL
            FROM MLINSTALL I
                JOIN MLMCM M ON ( I.IDINSTALL = M.IDINSTALL )
                JOIN MLMODULE MD ON ( M.IDMCM = MD.IDMCM )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GR ON ( GR.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GRUS
                    ON ( GRUS.IDGRUPOUSUARIO = GR.IDGRUPOUSUARIO )
            WHERE GRUS.IDUSUARIO IN (${usuarios}) AND M.IDMCM IN (${mcmList})
        `, [...userIds, ...mcmIds]) ?? [];

        const idInstalls: number[] = [...new Set<number>(instalacoes.map((site: Record<string, unknown>) => Number(site.IDINSTALL)))];
        const modulockers = await this.readSiteModulockersOf(userIds, idInstalls);

        for (const site of instalacoes) {
            const usuario = Number(site.IDUSUARIO);
            const lista = porUsuario.get(usuario) ?? [];

            lista.push({
                siteId: String(site.IDSITE ?? ''),
                siteDescription: String(site.DSINSTALL ?? ''),
                modulockers: modulockers.get(`${usuario}:${Number(site.IDINSTALL)}`) ?? [],
            });
            porUsuario.set(usuario, lista);
        }

        return porUsuario;
    }

    /** Os modulockers de cada instalacao, por destinatario, do jeito que a tela os mostra. */
    private async readSiteModulockersOf(userIds: number[], idInstalls: number[]) {

        const porChave = new Map<string, AppBffRecipient['sites'][number]['modulockers']>();

        if (!idInstalls.length) return porChave;

        const usuarios = this.inList(userIds, 0);
        const installs = this.inList(idInstalls, userIds.length);

        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                GRUS.IDUSUARIO, M.IDINSTALL,
                M.IDMCM, M.DSMCM, M.IDENDERECO, GRUS.STUSUARIO,
                E.LOGRADOURO, E.NUMERO, E.BAIRRO, E.CEP, C.DSCIDADE, U.DSUF
            FROM MLMCM M
                JOIN MLENDERECO E ON ( M.IDENDERECO = E.IDENDERECO )
                JOIN MLCIDADE C ON ( C.IDCIDADE = E.IDCIDADE )
                JOIN MLUF U ON ( U.IDUF = C.IDUF )
                JOIN MLMODULE MD ON ( M.IDMCM = MD.IDMCM )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GR ON ( GR.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GRUS
                    ON ( GRUS.IDGRUPOUSUARIO = GR.IDGRUPOUSUARIO
                         AND ( GRUS.STUSUARIO IN (0, 2, 3) OR GRUS.STUSUARIO IS NULL )
                         AND GRUS.IDUSUARIO IN (${usuarios}) )
            WHERE M.IDINSTALL IN (${installs})
        `, [...userIds, ...idInstalls]) ?? [];

        for (const row of rows) {
            const chave = `${Number(row.IDUSUARIO)}:${Number(row.IDINSTALL)}`;
            const lista = porChave.get(chave) ?? [];

            lista.push({
                modulockerId: String(row.IDMCM),
                modulockerDescription: String(row.DSMCM ?? ''),
                addressId: String(row.IDENDERECO ?? ''),
                street: String(row.LOGRADOURO ?? ''),
                number: String(row.NUMERO ?? ''),
                district: String(row.BAIRRO ?? ''),
                zipCode: String(row.CEP ?? ''),
                city: String(row.DSCIDADE ?? ''),
                state: String(row.DSUF ?? ''),
                /** 4 e o vinculo pendente de aprovacao; 0 e o ativo. */
                membership: Number(row.STUSUARIO ?? 0) === 4
                    ? AppBffMembership.Pending
                    : AppBffMembership.Active,
                /** O Delphi le o `STUSUARIO` com `AsInteger`: nulo sai 0. */
                status: Number(row.STUSUARIO ?? 0),
            });
            porChave.set(chave, lista);
        }

        return porChave;
    }

    /** O complemento do destinatario naqueles modulockers. */
    /**
     * Os complementos de varios destinatarios numa ida so.
     *
     * Mesma consulta do {@link readComplements}, com a lista de usuarios no
     * lugar do usuario unico — o resultado volta agrupado por `IDUSUARIO`.
     */
    private async readComplementsOf(
        userIds: number[],
        mcmIds: number[],
    ): Promise<Map<number, AppBffComplement[]>> {

        const porUsuario = new Map<number, AppBffComplement[]>();

        if (!userIds.length) return porUsuario;

        const userList = this.inList(userIds, 0);
        const mcmList = this.inList(mcmIds, userIds.length);

        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                UE.IDUSUARIO,
                C.IDCOMPLEMENTO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO,
                TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO, MCMT.ORDEM
            FROM MLCOMPLEMENTO C
                JOIN MLTIPOCOMPLEMENTO TC ON ( C.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
                JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDENDERECO = C.IDENDERECO )
                JOIN MLMCM_MLTIPOCOMPLEMENTO MCMT
                    ON ( MCMT.IDMCM = UE.IDMCM AND MCMT.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
            WHERE UE.IDUSUARIO IN (${userList}) AND UE.IDMCM IN (${mcmList})
            ORDER BY UE.IDUSUARIO, MCMT.ORDEM
        `, [...userIds, ...mcmIds]);

        for (const row of rows ?? []) {

            const userId = Number(row.IDUSUARIO);
            const lista = porUsuario.get(userId) ?? [];

            lista.push({
                id: String(row.IDCOMPLEMENTO),
                kindId: String(row.IDTIPOCOMPLEMENTO),
                kindUuid: String(row.UUIDTIPOCOMPLEMENTO ?? ''),
                kindLabel: String(row.DSCOMPLEMENTO ?? ''),
                value: String(row.VLCOMPLEMENTO ?? ''),
                order: Number(row.ORDEM ?? 0),
            });

            porUsuario.set(userId, lista);
        }

        return porUsuario;
    }

    private async readComplements(userId: number, mcmIds: number[]) {

        const mcmList = this.inList(mcmIds, 1);

        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                C.IDCOMPLEMENTO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO,
                TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO, MCMT.ORDEM
            FROM MLCOMPLEMENTO C
                JOIN MLTIPOCOMPLEMENTO TC ON ( C.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
                JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDENDERECO = C.IDENDERECO )
                JOIN MLMCM_MLTIPOCOMPLEMENTO MCMT
                    ON ( MCMT.IDMCM = UE.IDMCM AND MCMT.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
            WHERE UE.IDUSUARIO = @0 AND UE.IDMCM IN (${mcmList})
            ORDER BY MCMT.ORDEM
        `, [userId, ...mcmIds]);

        return (rows ?? []).map((row) => ({
            id: String(row.IDCOMPLEMENTO),
            kindId: String(row.IDTIPOCOMPLEMENTO),
            kindUuid: String(row.UUIDTIPOCOMPLEMENTO ?? ''),
            kindLabel: String(row.DSCOMPLEMENTO ?? ''),
            value: String(row.VLCOMPLEMENTO ?? ''),
            order: Number(row.ORDEM ?? 0),
        }));
    }

    /**
     * O app manda a lista de modulockers como CSV, e o Delphi a interpola
     * direto na SQL. Aqui ela vira parametro, um por item — o valor nunca entra
     * no texto da consulta.
     */
    private numericList(values: string[] | undefined): number[] {
        return (values ?? [])
            .flatMap((value) => String(value).split(','))
            .map((value) => Number(String(value).trim()))
            .filter((value) => Number.isInteger(value) && value > 0);
    }

    private inList(values: number[], from: number): string {
        return values.map((_, index) => `@${from + index}`).join(', ');
    }
}
