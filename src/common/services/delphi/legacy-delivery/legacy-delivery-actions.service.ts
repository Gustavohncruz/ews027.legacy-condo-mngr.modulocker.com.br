import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppBffDeliveryCancelService } from "../app-bff/app-bff-delivery-cancel.service";
import { AppBffDeliveryRenewService } from "../app-bff/app-bff-delivery-renew.service";
import { AppBffAdminTicketService } from "../app-bff/app-bff-admin-ticket.service";
import { BusEzVaultService } from "src/components/ec016.message.bus.modulocker.com.br/ews007/ez-vault/ez-vault.service";
import { BusWppMessageService } from "src/components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service";
import { DeliveryActions } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-actions.enum";
import { LEGACY_DELIVERY_STATUS, legacyDeliveryActions } from "src/common/constants/legacy-delivery-state";
import { LegacyDeliveryQueryService } from "./legacy-delivery-query.service";
import { LegacyDeliveryRow } from "./legacy-delivery-view.assembler";
import { NormalizeBoxesInput, NormalizeBoxesResult } from "src/common/models/delphi/normalizeBox/normalizeBox.interface";

/** A encomenda existe, mas a operação pede uma caixa e ela não tem. */
export class LegacyDeliveryWithoutBoxError extends Error { }

/** A encomenda não admite a operação: já encerrada, porta pendente ou sem o que o QR precisa. */
export class LegacyDeliveryNotPickableError extends Error { }

const PICKUP_EXTENDED_EXPIRED_OBSERVATION = 'Prazo vencido: apresente este QR code no Modulocker para retirar';
const PICKUP_EXTENDED_OBSERVATION = 'Apresente este QR code no Modulocker para retirar';
const TIMEZONE = 'America/Sao_Paulo';

/** Quem está operando, pelo lado da plataforma. */
export interface LegacyDeliveryOperator {
    /** `id` da sessão — o uuid do usuário na plataforma. */
    id: string;
    name: string;
}

/**
 * As quatro operações do console sobre a encomenda do legado.
 *
 * Este serviço é a **concha**: ele não tem regra de negócio nenhuma. Quem
 * cancela, renova, coleta e adiciona item continua sendo o serviço que já
 * existia para o app — as mesmas escritas, o mesmo diálogo com o equipamento,
 * o mesmo ticket. O que mora aqui são as três costuras que o console precisa:
 *
 * 1. **traduzir o uuid da tela para o `IDTRANSACAO` do legado**, conferindo o
 *    escopo de condomínio de quem pediu (no `LegacyDeliveryQueryService`);
 * 2. **resolver o operador no legado**, quando ele existe lá;
 * 3. **tirar do caminho a segunda autorização**, que no app é o vínculo de
 *    síndico no Delphi e aqui já foi decidida pela plataforma.
 *
 * A autorização é do Node, ponto: perfil na sessão do Redis e escopo de
 * condomínio. O legado não é consultado sobre quem pode — ele é o lugar onde a
 * operação acontece.
 */
@Injectable()
export class LegacyDeliveryActionsService {

    private readonly logger = new Logger(LegacyDeliveryActionsService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly query: LegacyDeliveryQueryService,
        private readonly cancelService: AppBffDeliveryCancelService,
        private readonly renewService: AppBffDeliveryRenewService,
        private readonly ticketService: AppBffAdminTicketService,
        private readonly ezVault: BusEzVaultService,
        private readonly wpp: BusWppMessageService,
    ) { }

    async cancel(
        uuid: string,
        operator: LegacyDeliveryOperator,
        scopedCondoIds?: string[],
    ): Promise<{ id: string; legacyCode: number }> {

        const row = await this.query.findByUuid(uuid, scopedCondoIds);

        await this.cancelService.cancelFromPlatform(
            Number(row.idTransacao),
            LegacyDeliveryActionsService.describe(operator),
        );

        return { id: uuid, legacyCode: Number(row.idTransacao) };
    }

    /**
     * Normaliza um conjunto específico de boxes ou todos os boxes de um modulocker (`IDMCM`).
     *
     */
    async normalizeBox(
        snmcm: string,
        input?: NormalizeBoxesInput,
    ): Promise<NormalizeBoxesResult> {

        const normalizedBoxes: number[] = [];
        const closedTransactions: number[] = [];
        let idMcm!: number;

        await this.dataSource.transaction(async (manager) => {
            const [mcm] = await manager.query(
                `SELECT TOP 1 SNMCM, IDMCM FROM MLMCM WITH(NOLOCK) WHERE SNMCM = @0`,
                [snmcm],
            ) ?? [];

            if (!mcm?.SNMCM) {
                throw new Error(`Serial Number ${snmcm} não encontrado.`);
            }

            idMcm = Number(mcm.IDMCM);

            const [param] = await manager.query(
                `SELECT TOP 1 VALOR FROM MLPARAME WITH(NOLOCK) WHERE CHAVE = 'BROKER_IP_MODULOCKER'`,
            ) ?? [];

            const host = String(param?.VALOR ?? '').trim();
            const serialHeader = `serial=${String(mcm.SNMCM).trim()}`;

            // 1. Define as tags alvo: lista explícita ou todas as do MCM (TAG <> 255)
            const requestedBoxes = (input?.boxes ?? [])
                .map((b) => Number(b))
                .filter((b) => Number.isInteger(b) && b > 0);

            let targetTags: number[];

            if (requestedBoxes.length > 0) {
                targetTags = Array.from(new Set(requestedBoxes));
            } else {
                const rows: Array<{ TAG: number }> = await manager.query(
                    `
                SELECT DISTINCT B.TAG
                FROM MLMCM M WITH(NOLOCK)
                    JOIN MLMODULE MO WITH(NOLOCK) ON M.IDMCM = MO.IDMCM
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON UL.IDMODULE = MO.IDMODULE
                    JOIN MLBOX B WITH(NOLOCK) ON B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
                WHERE M.SNMCM = @0
                  AND B.TAG <> 255
                ORDER BY B.TAG
                `,
                    [snmcm],
                ) ?? [];

                targetTags = rows.map((r) => Number(r.TAG));
            }

            if (targetTags.length === 0) {
                return;
            }

            // 2. Processa cada box: enfileira comando 7 e encerra locação/transação aberta
            for (const tag of targetTags) {
                const tid = LegacyDeliveryActionsService.generateCommandTid(idMcm);
                const body = JSON.stringify({
                    tid: Number(tid),
                    command: 7,
                    args: { box: tag },
                });

                await manager.query(
                    `
                INSERT INTO MLQUEUECMD (DTCMD, STCMD, URL, BODY, HEADER, HOST, IDMCM)
                VALUES (GETDATE(), 0, '/v1/mlproxy/command', @0, @1, @2, @3)
                `,
                    [body, serialHeader, host, idMcm],
                );

                const activeRentals: Array<{ IDTRANSACAO: number }> = await manager.query(
                    `
                SELECT L.IDTRANSACAO
                FROM MLLOCACAO L WITH(NOLOCK)
                    JOIN MLBOX B WITH(NOLOCK) ON L.IDBOX = B.IDBOX
                WHERE L.IDMCM = @0
                  AND B.TAG = @1
                  AND L.DHFIM IS NULL
                  AND L.IDTRANSACAO IS NOT NULL
                `,
                    [idMcm, tag],
                ) ?? [];

                for (const rental of activeRentals) {
                    const idTransacao = Number(rental.IDTRANSACAO);
                    if (idTransacao <= 0) continue;

                    await manager.query(
                        `
                    UPDATE MLTRANSACAO
                       SET STTRANSACAO = 12
                     WHERE ISNULL(STTRANSACAO, 0) NOT IN ( 5, 6, 9, 10, 12, 13)
                       AND IDTRANSACAO = @0;

                    UPDATE MLLOCACAO
                       SET DHFIM = GETUTCDATE()
                     WHERE DHFIM IS NULL
                       AND IDTRANSACAO = @0;
                    `,
                        [idTransacao],
                    );

                    closedTransactions.push(idTransacao);
                }

                normalizedBoxes.push(tag);
            }

        });

        return {
            idMcm,
            normalizedBoxes,
            closedTransactions: Array.from(new Set(closedTransactions)),
        };
    }

    /**
     * Replica o `tid` do Delphi: `IDMCM` concatenado com 3 dígitos aleatórios (0..8).
     */
    private static generateCommandTid(idMcm: number): string {
        const suffix = Array.from({ length: 3 }, () => Math.floor(Math.random() * 9)).join('');
        return `${idMcm}${suffix}`;
    }

    /**
     * A renovação do app nunca perguntou quem estava pedindo — ela enfileira o
     * comando em `MLQUEUECMD` e marca a transação. O caminho do console só muda
     * qual comando da fila conta (ver `renewFromPlatform`).
     */
    async renew(
        uuid: string,
        operator: LegacyDeliveryOperator,
        scopedCondoIds?: string[],
        notes?: string,
    ): Promise<{ id: string; legacyCode: number; notes: string; expiresAt: string }> {

        const row = await this.query.findByUuid(uuid, scopedCondoIds);

        const result = await this.renewService.renewFromPlatform(
            Number(row.idTransacao),
            notes ?? '',
        );

        this.logger.log(
            `Encomenda ${row.idTransacao} renovada por ${LegacyDeliveryActionsService.describe(operator)}`,
        );

        /**
         * A validade é a que o serviço calcula na hora, como o Delphi: a fila
         * ainda não rodou, e o resultado dela a tela lê no detalhe
         * (`lastRenewal`).
         */
        return {
            id: uuid,
            legacyCode: Number(row.idTransacao),
            notes: result.notes,
            expiresAt: result.expiresAt,
        };
    }

    async collect(
        uuid: string,
        operator: LegacyDeliveryOperator,
        scopedCondoIds?: string[],
    ): Promise<{ id: string; legacyCode: number; ticket: string; descr: string }> {

        const row = await this.query.findByUuid(uuid, scopedCondoIds);
        const idUsuario = await this.legacyUserOf(operator);

        const ticket = await this.ticketService.collectFromPlatform(
            Number(row.idTransacao), idUsuario, LegacyDeliveryActionsService.boxOf(row),
        );

        this.logger.log(
            `Coleta da encomenda ${row.idTransacao} emitida por ${LegacyDeliveryActionsService.describe(operator)}`,
        );

        return { id: uuid, legacyCode: Number(row.idTransacao), ...ticket };
    }

    async append(
        uuid: string,
        operator: LegacyDeliveryOperator,
        scopedCondoIds?: string[],
    ): Promise<{ id: string; legacyCode: number; ticket: string; descr: string }> {

        const row = await this.query.findByUuid(uuid, scopedCondoIds);
        const idUsuario = await this.legacyUserOf(operator);

        const ticket = await this.ticketService.addItemFromPlatform(
            Number(row.idTransacao), idUsuario, LegacyDeliveryActionsService.boxOf(row),
        );

        this.logger.log(
            `Adição de item na encomenda ${row.idTransacao} emitida por ${LegacyDeliveryActionsService.describe(operator)}`,
        );

        return { id: uuid, legacyCode: Number(row.idTransacao), ...ticket };
    }

    /**
     * O QR binário A55B de retirada da encomenda vencida: na primeira
     * apresentação o equipamento estende o prazo por `CAHTAVALIDITYMIN`.
     *
     * Os três dados do ticket são os que o ews048 manda ao ews007 no
     * `legacydelivery` do A55A: o destinatário da encomenda (`IDUSUARIODEST`),
     * o MD5 do `IDTRANSACAO` que o equipamento procura e o serial do modulocker.
     */
    async pickupExtended(
        uuid: string,
        scopedCondoIds?: string[],
    ): Promise<{ id: string; legacyCode: number; ticket: string }> {

        const { row, ticket } = await this.pickupExtendedTicket(uuid, scopedCondoIds);

        return { id: uuid, legacyCode: Number(row.idTransacao), ticket };
    }

    /** O mesmo QR de {@link pickupExtended}, entregue ao destinatário por WhatsApp. */
    async pickupExtendedByWhatsapp(
        uuid: string,
        input: { phone: string; name: string },
        scopedCondoIds?: string[],
    ): Promise<{ id: string; legacyCode: number }> {

        const { row, ticket } = await this.pickupExtendedTicket(uuid, scopedCondoIds);

        const expired = LEGACY_DELIVERY_STATUS.EXPIRED.states.some((state) => state === Number(row.state))
            || (row.expiresAt != null && new Date(row.expiresAt).getTime() <= Date.now());

        const payload = {
            to: input.phone,
            name: input.name,
            box: String(row.tag ?? ''),
            size: row.boxSize ?? '',
            complements: row.unitText ? [row.unitText] : [],
            expiresAt: !expired && row.expiresAt
                ? new Date(row.expiresAt).toLocaleDateString('pt-BR', { timeZone: TIMEZONE }) : '',
            expiresAtTime: !expired && row.expiresAt
                ? new Date(row.expiresAt).toLocaleTimeString('pt-BR', { timeZone: TIMEZONE, hour: '2-digit', minute: '2-digit' }) : '',
            qrcodeData: ticket,
            password: '',
            location: `${row.condoDescription}: ${row.mcmDescription}`,
            observation: expired ? PICKUP_EXTENDED_EXPIRED_OBSERVATION : PICKUP_EXTENDED_OBSERVATION,
            operationCode: String(row.idTransacao),
            transactionId: row.uuidTransacao ?? undefined,
        };

        // O template da retirada com extensão diz "prazo vencido"; no prazo vai o card regular.
        const response = expired
            ? await this.wpp.sendDeliveryPickupExtended(payload)
            : await this.wpp.sendDeliveryAvailableWithId(payload);

        if (!response?.success)
            throw new Error('Falha ao enviar o QR code por WhatsApp');

        this.logger.log(`QR de retirada com extensão da encomenda ${row.idTransacao} enviado por WhatsApp`);

        return { id: uuid, legacyCode: Number(row.idTransacao) };
    }

    private async pickupExtendedTicket(
        uuid: string,
        scopedCondoIds?: string[],
    ): Promise<{ row: LegacyDeliveryRow; ticket: string }> {

        const row = await this.query.findByUuid(uuid, scopedCondoIds);

        if (!legacyDeliveryActions(row.state).includes(DeliveryActions.PickupExtended))
            throw new LegacyDeliveryNotPickableError('Ação não permitida para o estado da encomenda.');

        const [source] = await this.dataSource.query(`
            SELECT T.IDUSUARIODEST, M.CAHTAVALIDITYMIN
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = @1 )
            WHERE T.IDTRANSACAO = @0
        `, [row.idTransacao, row.idMcm]) ?? [];

        const userId = Number(source?.IDUSUARIODEST ?? 0);
        const extensionMinutes = Number(source?.CAHTAVALIDITYMIN ?? 0);

        if (!row.snMcm || !userId || !extensionMinutes)
            throw new LegacyDeliveryNotPickableError(
                'A encomenda não tem destinatário, modulocker ou prazo de validade para o QR de retirada.',
            );

        const generated = await this.ezVault.createLegacyPickupExtendedTicket({
            serialNumber: row.snMcm,
            userId,
            transactionHash: AppBffAdminTicketService.hash(Number(row.idTransacao)),
            extensionMinutes,
        });

        if (!generated?.ticket)
            throw new Error('Falha ao gerar o QR code de retirada com extensão de prazo');

        return { row, ticket: generated.ticket };
    }

    /**
     * O `MLUSUARIO` do operador, quando ele também existe no legado.
     *
     * O casamento é pelo `UUIDUSUARIO`, que é a mesma chave dos dois lados —
     * é assim que o morador que nasceu na plataforma é reencontrado aqui. O
     * gestor que usa o app tem linha; o operador de backoffice, não.
     *
     * `null` quando não há linha, e é o valor que vai para `MLCOLLECT` e
     * `MLTRANSACAO_ITEM` (colunas anuláveis, com FK para `MLUSUARIO`). Gravar
     * um número qualquer apontaria a operação para outra pessoa, e a FK recusa
     * um id inventado. **Quem executou fica no audit log**, com nome e id da
     * sessão — essa é a trilha de autoria da plataforma.
     */
    private async legacyUserOf(operator: LegacyDeliveryOperator): Promise<number | null> {

        if (!operator?.id) return null;

        const [row] = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE UUIDUSUARIO = @0
        `, [operator.id]) ?? [];

        if (!row) {
            this.logger.debug(
                `Operador ${operator.id} não tem cadastro no legado; a operação vai sem IDUSUARIO`,
            );
            return null;
        }

        return Number(row.IDUSUARIO);
    }

    /**
     * A caixa sai da própria encomenda, e não do corpo da requisição: é a
     * caixa em que ela está, e deixar o cliente escolher abriria a porta errada.
     */
    private static boxOf(row: LegacyDeliveryRow): number {

        const tag = Number(row.tag ?? 0);

        if (!tag)
            throw new LegacyDeliveryWithoutBoxError(
                'A encomenda não está em nenhuma caixa; a operação precisa de uma.',
            );

        return tag;
    }

    private static describe(operator: LegacyDeliveryOperator): string {
        return `${operator?.name ?? 'desconhecido'} (${operator?.id ?? '-'})`;
    }
}
