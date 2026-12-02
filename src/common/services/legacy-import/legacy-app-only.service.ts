import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, QueryRunner } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppError } from "src/common/exceptions/appError";
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { LegacySetAppOnlyRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-app-only.interface";

interface McmManagementFlag {
    snMcm: string;
    managementNodeJs: number;
}

export interface McmManagementFlagAudit {
    snMcm: string;
    before: number;
    after: number;
}

/**
 * Auditoria do `MLUSUARIO` no rollback — contagens, não linha a linha: um
 * install de porte médio tem centenas de usuários (616 em QA) e o `resolution`
 * da pipeline não é lugar para essa lista.
 */
export interface UserManagementFlagAudit {
    /** usuários dos MCMs do install — o escopo exato do `UPDATE` */
    scoped: number;
    /** quantos estavam com `MANAGEMENTNODEJS <> 0` antes (o que a trigger deixou) */
    before: number;
    /** quantos seguem com `MANAGEMENTNODEJS <> 0` depois — tem de ser `0` */
    after: number;
}

/**
 * "Apenas aplicativo" — PROPOSTA-IMPORTACAO-LEGADO §6.1/T8 (resposta ao D1), R6.
 *
 * Única escrita da importação no Delphi — todo o resto da pipeline é read-only
 * (R2/R4). Roda por último, depois de todos os appliers e antes das encomendas.
 *
 * Marca `MLMCM.MANAGEMENTNODEJS` em **todos** os MCMs de um `MLINSTALL`, numa
 * única transação por `UUIDINSTALL`, com leitura antes/depois de cada MCM
 * devolvida no `payload` — quem persiste esse par no `resolution` da pipeline
 * é o chamador (ews034), que é o dono da pipeline.
 *
 * `enabled: false` faz o `UPDATE` simétrico: é o caminho de rollback manual de
 * uma pipeline já aplicada. **Só o rollback** grava também `MLUSUARIO` — ver
 * `clearUserManagementFlags` e `ESTADO-2026-08-12` §4.1.
 *
 * Não toca `modulocker.service.ts`/`user.service.ts`: os caminhos de
 * create/update de MCM e de usuário continuam gravando `?? 1` por conta
 * própria, fora deste fluxo.
 */
@Injectable()
export class LegacyAppOnlyService {

    private readonly logger = new Logger(LegacyAppOnlyService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async setAppOnly(request: LegacySetAppOnlyRequestInterface): Promise<MessageBusResponse> {

        const uuidInstall = request?.uuidInstall;
        if (!uuidInstall) throw new AppError('uuidInstall é obrigatório', 400);
        if (typeof request?.enabled !== 'boolean') throw new AppError('enabled é obrigatório', 400);

        const managementNodeJs = request.enabled ? 1 : 0;

        const runner = this.dataSource.createQueryRunner();
        await runner.connect();
        await runner.startTransaction();

        try {

            const idInstall = await this.resolveIdInstall(runner, uuidInstall);
            const before = await this.readManagementFlags(runner, idInstall);

            await runner.query(`
                UPDATE MLMCM SET MANAGEMENTNODEJS = @0
                WHERE IDINSTALL = @1
            `, [managementNodeJs, idInstall]);

            const after = await this.readManagementFlags(runner, idInstall);

            // Só o rollback desce para `MLUSUARIO` (ESTADO-2026-08-12 §4.1) — na
            // mesma transação do `UPDATE MLMCM` acima.
            const users = request.enabled ? null : await this.clearUserManagementFlags(runner, idInstall);

            await runner.commitTransaction();

            return {
                code: MessageBusResponseCode.Ok,
                message: `MLMCM.MANAGEMENTNODEJS = ${managementNodeJs} aplicado a ${after.length} Modulocker(s) do install ${uuidInstall}`,
                payload: {
                    uuidInstall,
                    enabled: request.enabled,
                    mcms: this.mergeAudit(before, after),
                    ...(users ? { users } : {}),
                },
            };

        } catch (error) {

            await runner.rollbackTransaction();
            this.logger.error(`Falha ao marcar apenas-aplicativo do install ${uuidInstall}: ${error?.message}`, error?.stack);
            throw error;

        } finally {
            await runner.release();
        }
    }

    /** `MLINSTALL.UUIDINSTALL` -> `IDINSTALL`, dentro da mesma transação do `UPDATE` */
    private async resolveIdInstall(runner: QueryRunner, uuidInstall: string): Promise<number> {

        const [row] = await runner.query(`
            SELECT TOP 1 IDINSTALL idInstall
            FROM MLINSTALL WITH(NOLOCK)
            WHERE TRY_CONVERT(uniqueidentifier, UUIDINSTALL) = TRY_CONVERT(uniqueidentifier, @0)
        `, [uuidInstall]);

        if (!row) throw new AppError(`Condomínio legado não encontrado para o UUIDINSTALL: ${uuidInstall}`, 404);

        return Number(row.idInstall);
    }

    /** Todos os `MLMCM` do install — par antes/depois da auditoria (§9) */
    private async readManagementFlags(runner: QueryRunner, idInstall: number): Promise<McmManagementFlag[]> {
        return runner.query(`
            SELECT SNMCM snMcm, MANAGEMENTNODEJS managementNodeJs
            FROM MLMCM WITH(NOLOCK)
            WHERE IDINSTALL = @0
            ORDER BY SNMCM
        `, [idInstall]);
    }

    /**
     * Usuários **dos MCMs do install** — o escopo exato do rollback em `MLUSUARIO`.
     *
     * `MLUSUARIO` não tem `IDINSTALL`; o vínculo com o armário existe por dois
     * caminhos no Delphi, e um usuário pode ter só um deles:
     *
     * 1. `MLUSUARIO_MLENDERECO(IDUSUARIO, IDMCM)` — endereço do morador naquele MCM;
     * 2. `MLGRUPOUSUARIO_MLUSUARIO` ⨝ `MLGRUPOUSUARIO` ⨝ `MLUNIDADELOGICA` ⨝
     *    `MLMODULE` ⨝ `MLMCM` — o grupo da unidade lógica, que é como o passo 5 do
     *    leitor (`legacy-import-reader.service.ts`) enumera os moradores do install.
     *
     * A união dos dois é o que "usuário deste MCM" significa no schema. Nenhum
     * dos dois ramos alcança MCM fora do `IDINSTALL` — não há alargamento de
     * escopo, só as duas formas de o mesmo vínculo estar registrado.
     */
    private readonly usersOfInstallPredicate = `
        MLUSUARIO.IDUSUARIO IN (
            SELECT USEN.IDUSUARIO
            FROM MLUSUARIO_MLENDERECO USEN
            JOIN MLMCM MCM ON MCM.IDMCM = USEN.IDMCM
            WHERE MCM.IDINSTALL = @0
            UNION
            SELECT GRUS.IDUSUARIO
            FROM MLGRUPOUSUARIO_MLUSUARIO GRUS
            JOIN MLGRUPOUSUARIO GU ON GU.IDGRUPOUSUARIO = GRUS.IDGRUPOUSUARIO
            JOIN MLUNIDADELOGICA UL ON UL.IDUNIDADELOGICA = GU.IDUNIDADELOGICA
            JOIN MLMODULE MD ON MD.IDMODULE = UL.IDMODULE
            JOIN MLMCM MCM ON MCM.IDMCM = MD.IDMCM
            WHERE MCM.IDINSTALL = @0
        )`;

    /**
     * Rollback: zera `MLUSUARIO.MANAGEMENTNODEJS` dos usuários dos MCMs do install.
     *
     * **Por que existe** (decisão de 2026-08-12, `ESTADO-2026-08-12` §4.1): há uma
     * trigger no Delphi que propaga `MLMCM.MANAGEMENTNODEJS = 1` para os usuários
     * do MCM. Se ela for simétrica, grava o mesmo `0` que este método grava —
     * mesmo valor, resultado idêntico, escrita idempotente. Se não for, este
     * método cobre o que ela deixa. Não existe cenário em que as duas divirjam,
     * e nenhum teste poderia decidir a simetria: o harness monta o schema por
     * `synchronize` sobre as entidades, sem trigger (PROTOCOLO §5.3).
     *
     * **Só no rollback.** A ativação (`enabled: true`) continua confiando na
     * trigger — comportamento validado pelo dono do produto em 2026-08-04.
     *
     * Sem `WITH(NOLOCK)`: são as linhas que esta transação está escrevendo, e
     * decidir escopo de `UPDATE` por leitura suja seria trocar auditoria por
     * concorrência.
     */
    private async clearUserManagementFlags(runner: QueryRunner, idInstall: number): Promise<UserManagementFlagAudit> {

        const before = await this.countUserManagementFlags(runner, idInstall);

        await runner.query(`
            UPDATE MLUSUARIO SET MANAGEMENTNODEJS = 0
            WHERE ${this.usersOfInstallPredicate}
        `, [idInstall]);

        const after = await this.countUserManagementFlags(runner, idInstall);

        return { scoped: before.scoped, before: before.marked, after: after.marked };
    }

    /** Quantos usuários do install existem e quantos estão marcados — auditoria do rollback */
    private async countUserManagementFlags(runner: QueryRunner, idInstall: number): Promise<{ scoped: number; marked: number }> {

        const [row] = await runner.query(`
            SELECT
                COUNT(*) scoped,
                SUM(CASE WHEN ISNULL(MLUSUARIO.MANAGEMENTNODEJS, 0) <> 0 THEN 1 ELSE 0 END) marked
            FROM MLUSUARIO
            WHERE ${this.usersOfInstallPredicate}
        `, [idInstall]);

        return { scoped: Number(row?.scoped ?? 0), marked: Number(row?.marked ?? 0) };
    }

    /** Junta antes/depois por `SNMCM` — é o que vira `resolution` na pipeline (ews034) */
    private mergeAudit(before: McmManagementFlag[], after: McmManagementFlag[]): McmManagementFlagAudit[] {
        const afterBySn = new Map(after.map((row) => [row.snMcm, row.managementNodeJs]));
        return before.map((row) => ({
            snMcm: row.snMcm,
            before: row.managementNodeJs,
            after: afterBySn.get(row.snMcm),
        }));
    }
}
