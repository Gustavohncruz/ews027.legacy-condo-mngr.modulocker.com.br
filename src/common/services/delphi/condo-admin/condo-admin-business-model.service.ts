import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, EntityManager } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { ModulockerDispatchStatus, ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";

/** O modulocker ou a chave não existem, ou o modulocker não é do escopo de quem pediu. */
export class CondoAdminBusinessModelNotFoundError extends Error {}

/** A chave já existe no modulocker. */
export class CondoAdminBusinessModelConflictError extends Error {}

/** O corpo não serve: chave ou valor que o equipamento não conseguiria ler, ou modulocker sem IP. */
export class CondoAdminBusinessModelRefusedError extends Error {}

export interface CondoAdminBusinessModelView {
    modulockerId: string;
    mlSN: string;
    parameters: Array<{ key: string; value: string }>;
    sentToModulocker: {
        state: ModulockerDispatchStatus['state'];
        requestedAt: Date | null;
        confirmedAt: Date | null;
    };
}

interface ModulockerRow {
    IDMCM: number;
    uuidMcm: string;
    SNMCM: string;
    IP: string;
    STMCM: number;
}

/**
 * O business model do modulocker: os parâmetros de operação, chave e valor, em
 * `MLPARAMETROOPERACIONAL` — o que o MCMManut edita no `TfrmBussinessModel` e o
 * que o equipamento baixa em `BusinessModelMCM` depois da ação 5.
 *
 * Toda escrita enfileira, na mesma transação, a tarefa de configuração em
 * `MLTASKTRAY` (`TPTASK = 2`), como o "Enviar atualização de configuração" do
 * MCMManut (`ufrmModulocker.pas:1481`). A fila expande essa tarefa pelo
 * `IDMCM`, e o andamento é o da última tarefa de configuração dele.
 *
 * A base tem um gatilho, `ModifyMLPARAMETROOPERACIONAL`, que a cada `INSERT`
 * ou `UPDATE` grava por conta própria um comando de ação 0 para o modulocker.
 * Esse comando não passa por `MLTASKTRAY` e não entra no andamento.
 */
@Injectable()
export class CondoAdminBusinessModelService {

    private static readonly TASK_NOTE = 'ews027 condoAdminBusinessModel';

    private static readonly NO_IP = '0.0.0.0';

    /** O tamanho de `CHAVE` e de `VALOR` na base. */
    private static readonly MAX_LENGTH = 100;

    /** A única chave que o `GetBusinessModelMCMV2` escreve entre aspas. */
    private static readonly QUOTED_KEY = 'CONTACTPHONE';

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly dispatch: ModulockerDispatchStatusService,
    ) { }

    async find(uuidMcm: string, scopedCondoIds?: string[]): Promise<CondoAdminBusinessModelView> {

        return this.view(await this.findModulocker(uuidMcm, scopedCondoIds));
    }

    async create(
        uuidMcm: string,
        parameter: { key: string; value: string },
        scopedCondoIds?: string[],
    ): Promise<CondoAdminBusinessModelView> {

        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);
        const key = this.checkKey(parameter?.key);
        const value = this.checkValue(key, parameter?.value);

        await this.dataSource.transaction(async (tx) => {

            if (await this.hasKey(tx, mcm, key))
                throw new CondoAdminBusinessModelConflictError(`A chave ${key} já existe`);

            await tx.query(`
                INSERT INTO MLPARAMETROOPERACIONAL ( CHAVE, IDMCM, VALOR ) VALUES ( @0, @1, @2 )
            `, [key, Number(mcm.IDMCM), value]);

            await this.enqueue(tx, mcm);
        });

        return this.view(mcm);
    }

    async update(
        uuidMcm: string,
        key: string,
        value: string,
        scopedCondoIds?: string[],
    ): Promise<CondoAdminBusinessModelView> {

        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);
        const checked = this.checkValue(key, value);

        await this.dataSource.transaction(async (tx) => {

            await this.requireKey(tx, mcm, key);

            await tx.query(`
                UPDATE MLPARAMETROOPERACIONAL SET VALOR = @2 WHERE IDMCM = @0 AND CHAVE = @1
            `, [Number(mcm.IDMCM), key, checked]);

            await this.enqueue(tx, mcm);
        });

        return this.view(mcm);
    }

    async remove(uuidMcm: string, key: string, scopedCondoIds?: string[]): Promise<CondoAdminBusinessModelView> {

        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);

        await this.dataSource.transaction(async (tx) => {

            await this.requireKey(tx, mcm, key);

            await tx.query(`
                DELETE FROM MLPARAMETROOPERACIONAL WHERE IDMCM = @0 AND CHAVE = @1
            `, [Number(mcm.IDMCM), key]);

            await this.enqueue(tx, mcm);
        });

        return this.view(mcm);
    }

    /**
     * Reenvia sem alterar nada. Como no Delphi, só vale para modulocker com IP
     * e ativo: a fila não gera comando para os outros.
     */
    async send(uuidMcm: string, scopedCondoIds?: string[]): Promise<CondoAdminBusinessModelView> {

        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);

        if ((mcm.IP ?? CondoAdminBusinessModelService.NO_IP) === CondoAdminBusinessModelService.NO_IP
            || Number(mcm.STMCM ?? 0) !== 0)
            throw new CondoAdminBusinessModelRefusedError('Modulocker desativado ou sem IP');

        await this.dataSource.transaction((tx) => this.enqueue(tx, mcm));

        return this.view(mcm);
    }

    private enqueue(tx: EntityManager, mcm: ModulockerRow): Promise<number> {

        return this.dispatch.enqueue(
            tx, 'config', { idMcm: Number(mcm.IDMCM) }, CondoAdminBusinessModelService.TASK_NOTE,
        );
    }

    /** `CHAVE` tem collation sem distinção de caixa: `timetopick` acha `TIMETOPICK`. */
    private async hasKey(tx: EntityManager, mcm: ModulockerRow, key: string): Promise<boolean> {

        const [existing] = await tx.query(`
            SELECT 1 found FROM MLPARAMETROOPERACIONAL WHERE IDMCM = @0 AND CHAVE = @1
        `, [Number(mcm.IDMCM), String(key ?? '')]) ?? [];

        return !!existing;
    }

    private async requireKey(tx: EntityManager, mcm: ModulockerRow, key: string): Promise<void> {

        if (!(await this.hasKey(tx, mcm, key)))
            throw new CondoAdminBusinessModelNotFoundError(`Chave ${key} não localizada`);
    }

    /** A chave vai crua, entre aspas, no JSON que o equipamento baixa. */
    private checkKey(key: unknown): string {

        const checked = String(key ?? '').trim();

        if (!checked || checked.length > CondoAdminBusinessModelService.MAX_LENGTH || /["\\\u0000-\u001f]/.test(checked))
            throw new CondoAdminBusinessModelRefusedError('Chave inválida');

        return checked;
    }

    /**
     * O `GetBusinessModelMCMV2` monta o JSON concatenando `VALOR` **sem aspas**
     * — só o `CONTACTPHONE` vai entre aspas. Um valor que não seja JSON por si
     * só quebra o documento inteiro que o equipamento lê.
     */
    private checkValue(key: string, value: unknown): string {

        if (typeof value !== 'string' || !value.trim() || value.length > CondoAdminBusinessModelService.MAX_LENGTH)
            throw new CondoAdminBusinessModelRefusedError('Valor inválido');

        if (key.toUpperCase() === CondoAdminBusinessModelService.QUOTED_KEY) {
            if (/["\\\u0000-\u001f]/.test(value)) throw new CondoAdminBusinessModelRefusedError('Valor inválido');
            return value;
        }

        try {
            JSON.parse(value);
        } catch {
            throw new CondoAdminBusinessModelRefusedError(`O valor de ${key} precisa ser um valor JSON, como 1 ou "texto"`);
        }

        return value;
    }

    private async view(mcm: ModulockerRow): Promise<CondoAdminBusinessModelView> {

        const idMcm = Number(mcm.IDMCM);

        const rows = await this.dataSource.query(`
            SELECT CHAVE, VALOR FROM MLPARAMETROOPERACIONAL WITH(NOLOCK) WHERE IDMCM = @0 ORDER BY CHAVE
        `, [idMcm]) ?? [];

        const [status] = await this.dispatch.statusOf('config', { idMcm }, [idMcm]);

        return {
            modulockerId: mcm.uuidMcm,
            mlSN: mcm.SNMCM ?? '',
            parameters: rows.map((row) => ({ key: row.CHAVE, value: row.VALOR ?? '' })),
            sentToModulocker: {
                state: status.state,
                requestedAt: status.requestedAt,
                confirmedAt: status.confirmedAt,
            },
        };
    }

    /** Fora do escopo é "não encontrado", como no resto da gestão. */
    private async findModulocker(uuidMcm: string, scopedCondoIds?: string[]): Promise<ModulockerRow> {

        if (scopedCondoIds?.length === 0) throw new CondoAdminBusinessModelNotFoundError('Modulocker não localizado');

        const params: unknown[] = [String(uuidMcm ?? '').toLowerCase()];

        let scope = '1 = 1';

        if (scopedCondoIds) {
            const placeholders = scopedCondoIds.map((condoId) => {
                params.push(String(condoId).toLowerCase());
                return `@${params.length - 1}`;
            });
            scope = `LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) IN (${placeholders.join(', ')})`;
        }

        const [row] = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm, M.SNMCM, M.IP, M.STMCM
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) = @0 AND ${scope}
        `, params) ?? [];

        if (!row) throw new CondoAdminBusinessModelNotFoundError('Modulocker não localizado');

        return row;
    }
}
