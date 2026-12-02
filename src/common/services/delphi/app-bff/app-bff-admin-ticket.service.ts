import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import * as crypto from "crypto";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { CahtaTicketService } from "src/common/services/cahta-ticket/cahta-ticket.service";
import { MCM_PARAM_DEFAULTS } from "src/common/constants/mcmparameters.constants";
import {
    ADMIN_TICKET_ACCESS_COUNT,
    ADMIN_TICKET_ALL_DAY_LONG,
    ADMIN_TICKET_DEVICE,
    ADMIN_TICKET_DOIT_ADDRESS,
    ADMIN_TICKET_MANAGER_PROFILE,
    ADMIN_TICKET_SESSION_TIME,
    AdminTicketCommand,
    CAHTA_QRCODE_CONN_ID,
    AdminTicketLabel,
    AdminTicketValidityKey,
} from "src/common/constants/admin-ticket.constants";

/** Quem pediu nao administra aquele modulocker. */
export class AdminTicketDeniedError extends Error {}

/** O modulocker nao tem o que a geracao do ticket precisa. */
export class AdminTicketMcmError extends Error {}

/**
 * A operacao do console mira uma caixa e a `TAG` nao veio.
 *
 * So o console recusa: o `Collect`, o `AddItem` e o `BoxResolve` do Delphi
 * (`Model.Transaction.pas:1378`, `:1843` e `:2304`) nao conferem a `TAG` e a
 * levam como veio ao `box` do ticket.
 */
export class AdminTicketBoxError extends Error {}

/**
 * Os tickets de operacao do gestor, na base legada.
 *
 * Reproduz `OpenMenu`, `Collect`, `AddItem` e `BoxResolve` do Delphi
 * (`Model/Model.Transaction.pas:794`, `:1164`, `:1449` e `:1844`), que servem o
 * `POST /api_mobile/OpenMenu`, o `PUT /api_mobile/CollectTransaction`, o
 * `POST /api_mobile/transaction/AddItem` e o `POST /api_mobile/boxresolve`.
 *
 * **O ticket nao vai ao equipamento.** Ele e a credencial que o gestor
 * apresenta, e a fechadura a le para disparar a operacao. O Delphi pedia o QR a
 * um webservice (`/v1/adminops/*`); aqui ele e montado pelo
 * `CahtaTicketService`, como ja acontece na credencial permanente do sindico —
 * o que muda e nao haver chamada de rede no meio.
 *
 * As quatro seguem o mesmo roteiro: conferir quem pede, ler as configs do
 * equipamento, registrar a operacao, gerar o ticket com o comando dela e gravar
 * `QRCODE` e `DHVALIDITY` na linha registrada.
 */
@Injectable()
export class AppBffAdminTicketService {

    private readonly logger = new Logger(AppBffAdminTicketService.name);

    /** O identificador do ticket e sorteado, e cabe em seis bytes. */
    private static readonly TICKET_UID_MAX = Math.trunc(2147483647 / 4);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly tickets: CahtaTicketService,
    ) { }

    /**
     * O menu de operacao do gestor.
     *
     * **A unica das quatro que nao fala de uma entrega**: registra em
     * `MLOPENMENUADMIN` e identifica a operacao pelo `id` dessa linha, e nao
     * por transacao. O `DoIt` tambem e diferente — leva `admin`, o uuid do
     * gestor sem as chaves, no lugar da caixa.
     */
    async openMenu(idMcm: number, idUsuario: number): Promise<{ ticket: string; descr: string }> {

        const mcm = await this.modulockerOf(idMcm, idUsuario);

        const [linha] = await this.dataSource.query(`
            INSERT INTO MLOPENMENUADMIN ( IDUSUARIO, IDMCM ) VALUES ( @0, @1 );
            SELECT SCOPE_IDENTITY() AS IDOPENMENUADMIN
        `, [idUsuario, idMcm]) ?? [];

        const idOperacao = Number(linha?.IDOPENMENUADMIN ?? 0);

        const validade = await this.validityOf(idMcm, AdminTicketValidityKey.MANAGER_OPEN);
        const expiraEm = AppBffAdminTicketService.expiresAt(validade);

        const ticket = await this.issue({
            mcm,
            command: AdminTicketCommand.ADMIN_MENU,
            expiresAt: expiraEm.date,
            doIt: {
                serialNumber: mcm.serial,
                expiresAt: expiraEm.wire,
                transaction: AppBffAdminTicketService.hash(idOperacao),
                admin: AppBffAdminTicketService.uuidSemChaves(mcm.uuidUsuario),
            },
        });

        await this.dataSource.query(`
            UPDATE MLOPENMENUADMIN SET QRCODE = @1, DHVALIDITY = @2 WHERE IDOPENMENUADMIN = @0
        `, [idOperacao, ticket, expiraEm.date]);

        this.logger.log(`Ticket de abertura emitido para o modulocker ${idMcm}`);

        return { ticket, descr: AdminTicketLabel.MANAGER_OPEN };
    }

    /**
     * A abertura de box vazio para inspeção, pedida pelo console.
     *
     * **Não registra em tabela nenhuma**: não há entrega nem operação do gestor
     * a que o ticket se ligue. O `DoIt` leva `admin`, o uuid de quem emitiu, a
     * `tag` do box e a validade — as chaves que o equipamento lê.
     */
    async inspectionOpenFromPlatform(
        idMcm: number,
        admin: string,
        tag: number,
        expiresIntervalHours: number,
    ): Promise<{ ticket: string; serialNumber: string; expiresAt: Date }> {

        const mcm = await this.modulockerById(idMcm);
        const expiraEm = AppBffAdminTicketService.expiresAt(expiresIntervalHours * 60);

        const ticket = await this.issue({
            mcm,
            command: AdminTicketCommand.INSPECTION_OPEN,
            expiresAt: expiraEm.date,
            doIt: {
                serialNumber: mcm.serial,
                admin: AppBffAdminTicketService.uuidSemChaves(admin),
                tag,
                expiresAt: expiraEm.wire,
            },
        });

        this.logger.log(`Ticket de inspeção emitido para o modulocker ${idMcm}, box ${tag}`);

        return { ticket, serialNumber: mcm.serial, expiresAt: expiraEm.date };
    }

    /** A coleta de encomendas: registra em `MLCOLLECT`. */
    async collect(idTransacao: number, idUsuario: number, tag: number) {
        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: AdminTicketCommand.ADMIN_COLLECT,
            validityKey: AdminTicketValidityKey.COLLECT,
            table: 'MLCOLLECT',
            key: 'IDCOLLECT',
        });
    }

    /**
     * A coleta pedida pelo console da plataforma.
     *
     * **O ticket e o mesmo**, byte a byte: mesmo comando, mesma validade, mesmo
     * registro em `MLCOLLECT`. O que muda e quem autoriza — pelo console, perfil
     * e escopo ja foram conferidos na plataforma, e pedir tambem o vinculo de
     * sindico no Delphi barraria o operador de backoffice, que nao tem cadastro
     * la.
     *
     * `idUsuario` e o `MLUSUARIO` correspondente ao operador **quando existe**;
     * `null` quando o operador so existe na plataforma. A coluna aceita nulo, e
     * gravar um numero qualquer apontaria a operacao para outra pessoa. Quem
     * executou fica no audit log.
     */
    async collectFromPlatform(idTransacao: number, idUsuario: number | null, tag: number) {

        if (!tag) throw new AdminTicketBoxError('Box Invalido.');

        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: AdminTicketCommand.ADMIN_COLLECT,
            validityKey: AdminTicketValidityKey.COLLECT,
            table: 'MLCOLLECT',
            key: 'IDCOLLECT',
            semVinculoNoLegado: true,
        });
    }

    /** A adicao de item pedida pelo console. Ver {@link collectFromPlatform}. */
    async addItemFromPlatform(idTransacao: number, idUsuario: number | null, tag: number) {

        if (!tag) throw new AdminTicketBoxError('Box Invalido.');

        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: AdminTicketCommand.ADMIN_APPEND,
            validityKey: AdminTicketValidityKey.ADD_ITEM,
            table: 'MLTRANSACAO_ITEM',
            key: 'IDTRANSACAO_ITEM',
            extraColumn: 'STTRANSACAO_ITEM',
            extraValue: 0,
            semVinculoNoLegado: true,
        });
    }

    /**
     * A adicao de um item a uma encomenda ja aberta.
     *
     * Registra em `MLTRANSACAO_ITEM`, que nasce com `STTRANSACAO_ITEM = 0` — e
     * a unica das quatro que grava estado proprio na insercao.
     */
    async addItem(idTransacao: number, idUsuario: number, tag: number) {
        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: AdminTicketCommand.ADMIN_APPEND,
            validityKey: AdminTicketValidityKey.ADD_ITEM,
            table: 'MLTRANSACAO_ITEM',
            key: 'IDTRANSACAO_ITEM',
            extraColumn: 'STTRANSACAO_ITEM',
            extraValue: 0,
        });
    }

    /**
     * A porta que ficou aberta: concluir ou cancelar a operacao.
     *
     * **Registra em `MLCOLLECT`**, e nao em tabela propria — e o que o Delphi
     * faz, reaproveitando o mesmo `INSERT` da coleta (`:1986`).
     */
    async boxResolve(idTransacao: number, idUsuario: number, tag: number) {
        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: AdminTicketCommand.ADMIN_BOX_RESOLVE,
            validityKey: AdminTicketValidityKey.BOX_RESOLVE,
            table: 'MLCOLLECT',
            key: 'IDCOLLECT',
        });
    }

    /**
     * O roteiro das tres que falam de uma entrega.
     *
     * Elas so diferem na tabela, na chave de validade e no comando. O `DoIt` e
     * o mesmo — serial, validade, a transacao em MD5 e a caixa — e a transacao
     * hasheada e o `IDTRANSACAO`, e nao o id da linha registrada.
     */
    private async forDelivery(op: {
        idTransacao: number;
        idUsuario: number | null;
        tag: number;
        command: string;
        validityKey: string;
        table: string;
        key: string;
        extraColumn?: string;
        extraValue?: number;
        /** Caminho do console: a autorizacao veio da plataforma (ver {@link collectFromPlatform}). */
        semVinculoNoLegado?: boolean;
    }): Promise<{ ticket: string; descr: string }> {

        const entrega = await this.deliveryOf(
            op.idTransacao, op.idUsuario, op.semVinculoNoLegado,
        );

        const colunas = op.extraColumn
            ? `IDUSUARIO, IDMCM, IDBOX, IDTRANSACAO, ${op.extraColumn}`
            : 'IDUSUARIO, IDMCM, IDBOX, IDTRANSACAO';
        const valores = op.extraColumn ? '@0, @1, @2, @3, @4' : '@0, @1, @2, @3';
        const parametros: unknown[] = [op.idUsuario, entrega.idMcm, entrega.idBox, op.idTransacao];

        if (op.extraColumn) parametros.push(op.extraValue ?? 0);

        const [linha] = await this.dataSource.query(`
            INSERT INTO ${op.table} ( ${colunas} ) VALUES ( ${valores} );
            SELECT SCOPE_IDENTITY() AS ID
        `, parametros) ?? [];

        const idOperacao = Number(linha?.ID ?? 0);

        const validade = await this.validityOf(entrega.idMcm, op.validityKey);
        const expiraEm = AppBffAdminTicketService.expiresAt(validade);

        const ticket = await this.issue({
            mcm: entrega,
            command: op.command,
            expiresAt: expiraEm.date,
            doIt: {
                serialNumber: entrega.serial,
                expiresAt: expiraEm.wire,
                transaction: AppBffAdminTicketService.hash(op.idTransacao),
                box: op.tag,
            },
        });

        await this.dataSource.query(`
            UPDATE ${op.table} SET QRCODE = @1, DHVALIDITY = @2 WHERE ${op.key} = @0
        `, [idOperacao, ticket, expiraEm.date]);

        this.logger.log(`Ticket ${op.command} emitido para a entrega ${op.idTransacao}`);

        return {
            ticket,
            descr: op.command === AdminTicketCommand.ADMIN_COLLECT
                ? AdminTicketLabel.MANAGER_OPEN
                : AdminTicketLabel.EMERGENCY_BOX,
        };
    }

    /** A geracao em si, que e a mesma para as quatro. */
    private async issue(op: {
        mcm: { connId: string; timeZone: number };
        command: string;
        /** Quando o QR Code para de valer: a mesma validade da operacao. */
        expiresAt: Date;
        doIt: Record<string, unknown>;
    }): Promise<string> {

        const inicio = new Date();

        const { ticket } = await this.tickets.generate({
            connID: CAHTA_QRCODE_CONN_ID,
            deviceSeed: ADMIN_TICKET_DEVICE.seed,
            ticketUid: this.ticketUid(),
            deviceId: ADMIN_TICKET_DEVICE.deviceId,
            userUid: ADMIN_TICKET_DEVICE.userUid,
            secretMask: ADMIN_TICKET_DEVICE.secretMask,
            appSeed: ADMIN_TICKET_DEVICE.appSeed,
            phoneUid: ADMIN_TICKET_DEVICE.phoneUid,
            pwdHash: '',
            accessCount: ADMIN_TICKET_ACCESS_COUNT,
            passwordTimeout: 50,
            passwordTryCount: 3,
            datetimeStart: inicio.toISOString(),
            datetimeEnd: op.expiresAt.toISOString(),
            dailyRestriction: ADMIN_TICKET_ALL_DAY_LONG,
            sessionTime: ADMIN_TICKET_SESSION_TIME,
            doItAddress: ADMIN_TICKET_DOIT_ADDRESS,
            doItType: op.command,
            doItContent: JSON.stringify(op.doIt),
            ack: 1,
            seq: 2,
            timeZone: op.mcm.timeZone,
        });

        return ticket;
    }

    /**
     * O equipamento e o fuso, se quem pede administra aquele modulocker.
     *
     * A condicao e a mesma da credencial do sindico: `FLUSERADM = 1` e os dois
     * `STUSUARIO` zerados. Sem linha, o pedido e recusado.
     */
    private async modulockerOf(idMcm: number, idUsuario: number): Promise<{
        connId: string; serial: string; timeZone: number; uuidUsuario: string;
    }> {

        const [row] = await this.dataSource.query(`
            SELECT TOP 1 M.CONNID, M.SNMCM, F.GMT, U.UUIDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                JOIN MLFUSOHORARIO F WITH(NOLOCK) ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
            WHERE M.IDMCM = @0 AND U.IDUSUARIO = @1
              AND ISNULL(GU.FLUSERADM, 0) = 1
              AND ISNULL(U.STUSUARIO, 0) = 0
              AND ISNULL(GU.STUSUARIO, 0) = 0
        `, [idMcm, idUsuario]) ?? [];

        if (!row) throw new AdminTicketDeniedError('Nenhum registro encontrado.');
        if (!row.CONNID) throw new AdminTicketMcmError('Modulocker informado invalido.');

        return {
            connId: String(row.CONNID),
            serial: String(row.SNMCM ?? ''),
            timeZone: Number(row.GMT ?? 0),
            uuidUsuario: String(row.UUIDUSUARIO ?? ''),
        };
    }

    /** O mesmo, partindo da entrega: traz tambem o modulocker e a caixa dela. */
    private async deliveryOf(
        idTransacao: number,
        idUsuario: number | null,
        semVinculoNoLegado = false,
    ): Promise<{
        connId: string; serial: string; timeZone: number; uuidUsuario: string;
        idMcm: number; idBox: number;
    }> {

        const [row] = await this.dataSource.query(`
            SELECT TOP 1 L.IDMCM, L.IDBOX
            FROM MLLOCACAO L WITH(NOLOCK)
            WHERE L.IDTRANSACAO = @0
            ORDER BY L.IDLOCACAO DESC
        `, [idTransacao]) ?? [];

        if (!row) throw new AdminTicketDeniedError('Nenhum registro encontrado.');

        const idMcm = Number(row.IDMCM ?? 0);
        const mcm = semVinculoNoLegado
            ? await this.modulockerById(idMcm)
            : await this.modulockerOf(idMcm, Number(idUsuario));

        return { ...mcm, idMcm, idBox: Number(row.IDBOX ?? 0) };
    }

    /**
     * O equipamento e o fuso, sem perguntar quem esta pedindo.
     *
     * E a consulta do {@link modulockerOf} sem os cinco joins que provam o
     * vinculo de sindico. `uuidUsuario` sai vazio: ele so alimenta o `DoIt` do
     * menu do gestor, que nao e caminho do console.
     */
    private async modulockerById(idMcm: number): Promise<{
        connId: string; serial: string; timeZone: number; uuidUsuario: string;
    }> {

        const [row] = await this.dataSource.query(`
            SELECT TOP 1 M.CONNID, M.SNMCM, F.GMT
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                JOIN MLFUSOHORARIO F WITH(NOLOCK) ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
            WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];

        if (!row?.CONNID) throw new AdminTicketMcmError('Modulocker informado invalido.');

        return {
            connId: String(row.CONNID),
            serial: String(row.SNMCM ?? ''),
            timeZone: Number(row.GMT ?? 0),
            uuidUsuario: '',
        };
    }

    /**
     * A validade da operacao, em minutos.
     *
     * Cai no padrao quando a instalacao nao tem a linha, que e o
     * `ISNULL(VALOR, '1800000')` do Delphi — aqui o padrao ja esta em
     * {@link MCM_PARAM_DEFAULTS}, com as quatro chaves.
     */
    private async validityOf(idMcm: number, chave: string): Promise<number> {

        const [row] = await this.dataSource.query(
            `SELECT VALOR FROM MLMCMPARAMETER WITH(NOLOCK) WHERE CHAVE = @1 AND IDMCM = @0`,
            [idMcm, chave],
        ) ?? [];

        const valor = row?.VALOR ?? MCM_PARAM_DEFAULTS[chave];

        return Number(valor) || 0;
    }

    /** `yyyy-mm-ddThh:mm:ss.sssZ`, como o `DataFormat` do Delphi. */
    private static expiresAt(minutos: number): { wire: string; date: Date } {

        const fim = new Date(Date.now() + minutos * 60_000);

        return { wire: fim.toISOString(), date: fim };
    }

    /** O MD5 em hexadecimal maiusculo, como o `HashStringAsHex` do Delphi. */
    static hash(valor: number): string {
        return crypto.createHash('md5').update(String(valor)).digest('hex').toUpperCase();
    }

    /** O Delphi manda o uuid **sem as chaves** (`copy(UUID, 2, len-2)`). */
    private static uuidSemChaves(uuid: string): string {
        return uuid.replace(/^\{/, '').replace(/\}$/, '');
    }

    /** Doze digitos hexadecimais, como o `IntToHex(id, 12)` do Delphi. */
    private ticketUid(): string {

        const sorteado = crypto.randomInt(AppBffAdminTicketService.TICKET_UID_MAX);

        return sorteado.toString(16).toUpperCase().padStart(12, '0');
    }
}
