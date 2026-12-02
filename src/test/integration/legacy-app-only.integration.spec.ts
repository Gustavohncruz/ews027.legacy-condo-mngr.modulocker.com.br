import { MessageBusResponseCode } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';
import { LegacyAppOnlyService } from 'src/common/services/legacy-import/legacy-app-only.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    INSTALL_APP_ONLY_ID,
    INSTALL_APP_ONLY_UUID,
    INSTALL_OUTRO_ID,
    INSTALL_OUTRO_UUID,
    MCM_APP_ONLY_ATIVO,
    MCM_APP_ONLY_INATIVO,
    MCM_OUTRO_INSTALL,
    seedAppOnlyCondos,
} from '../fixtures/legacy-app-only.fixture';

/**
 * Teste de integração da T8 (`LegacyAppOnlyService`) contra **MSSQL real** via
 * Testcontainers (PROTOCOLO §5.3) — reusa o harness bootstrapado pelo T1
 * (`bootstrapEws027Harness`), sem alterá-lo: o serviço da T8 é resolvido do
 * `moduleRef` que o harness já expõe.
 *
 * A T8 é a única escrita da importação no Delphi (R2/R4); a suíte cobre o
 * caminho feliz, o isolamento por `MLINSTALL`, a auditoria antes/depois, a
 * reversibilidade e a atomicidade transacional (asserções da task).
 */

jest.setTimeout(600_000);

interface ManagementFlagRow {
    snMcm: string;
    managementNodeJs: number;
}

describe('LegacyAppOnlyService (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let appOnly: LegacyAppOnlyService;

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        appOnly = harness.moduleRef.get(LegacyAppOnlyService);
        await seedAppOnlyCondos(harness.dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    async function forceManagementNodeJs(idInstall: number, value: number): Promise<void> {
        await harness.dataSource.query(`UPDATE MLMCM SET MANAGEMENTNODEJS = @0 WHERE IDINSTALL = @1`, [value, idInstall]);
    }

    async function readFlags(idInstall: number): Promise<ManagementFlagRow[]> {
        return harness.dataSource.query(`
            SELECT SNMCM snMcm, MANAGEMENTNODEJS managementNodeJs
            FROM MLMCM WHERE IDINSTALL = @0 ORDER BY SNMCM
        `, [idInstall]);
    }

    beforeEach(async () => {
        // 8 dos 9 MCMs de QA já nascem com MANAGEMENTNODEJS = 1 (§QA da task) —
        // sem forçar 0 aqui, o teste passaria mesmo que o UPDATE nunca rodasse.
        await forceManagementNodeJs(INSTALL_APP_ONLY_ID, 0);
        await forceManagementNodeJs(INSTALL_OUTRO_ID, 0);
    });

    it('marca todos os MCMs do install como MANAGEMENTNODEJS = 1', async () => {

        const response = await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: true });

        expect(response.code).toBe(MessageBusResponseCode.Ok);
        expect(await readFlags(INSTALL_APP_ONLY_ID)).toEqual([
            { snMcm: MCM_APP_ONLY_ATIVO, managementNodeJs: 1 },
            { snMcm: MCM_APP_ONLY_INATIVO, managementNodeJs: 1 },
        ]);
    });

    it('não altera MCM de outro MLINSTALL', async () => {

        await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: true });

        expect(await readFlags(INSTALL_OUTRO_ID)).toEqual([
            { snMcm: MCM_OUTRO_INSTALL, managementNodeJs: 0 },
        ]);
    });

    it('grava no payload o valor anterior e o novo, por MCM — auditoria da pipeline', async () => {

        const response = await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: true });

        expect(response.payload.mcms).toEqual([
            { snMcm: MCM_APP_ONLY_ATIVO, before: 0, after: 1 },
            { snMcm: MCM_APP_ONLY_INATIVO, before: 0, after: 1 },
        ]);
    });

    it('enabled: false reverte todos os MCMs do install para 0', async () => {

        await forceManagementNodeJs(INSTALL_APP_ONLY_ID, 1);

        const response = await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: false });

        expect(response.code).toBe(MessageBusResponseCode.Ok);
        expect(await readFlags(INSTALL_APP_ONLY_ID)).toEqual([
            { snMcm: MCM_APP_ONLY_ATIVO, managementNodeJs: 0 },
            { snMcm: MCM_APP_ONLY_INATIVO, managementNodeJs: 0 },
        ]);
    });

    /**
     * Deixa o `UPDATE` correr de verdade e força a falha só na leitura de
     * depois (já dentro da mesma transação, antes do commit) — assim a
     * asserção prova o `ROLLBACK` de uma escrita que **de fato aconteceu**,
     * não uma falha que aborta antes de qualquer `UPDATE`.
     */
    it('é transacional: falha no meio da transação não altera nenhum MCM', async () => {

        const dataSource = (appOnly as any).dataSource;
        const originalCreateQueryRunner = dataSource.createQueryRunner.bind(dataSource);

        jest.spyOn(dataSource, 'createQueryRunner').mockImplementationOnce(() => {
            const runner = originalCreateQueryRunner();
            const originalQuery = runner.query.bind(runner);
            let updated = false;

            runner.query = (async (sql: string, params?: unknown[]) => {
                if (typeof sql === 'string' && sql.includes('UPDATE MLMCM')) {
                    updated = true;
                    return originalQuery(sql, params);
                }
                if (updated && typeof sql === 'string' && sql.includes('MANAGEMENTNODEJS')) {
                    throw new Error('falha simulada no meio da transação');
                }
                return originalQuery(sql, params);
            }) as typeof runner.query;

            return runner;
        });

        await expect(
            appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: true }),
        ).rejects.toThrow('falha simulada no meio da transação');

        expect(await readFlags(INSTALL_APP_ONLY_ID)).toEqual([
            { snMcm: MCM_APP_ONLY_ATIVO, managementNodeJs: 0 },
            { snMcm: MCM_APP_ONLY_INATIVO, managementNodeJs: 0 },
        ]);
    });

    it('não escreve em nenhuma outra tabela do Delphi', async () => {

        const [before] = await harness.dataSource.query(`
            SELECT DSINSTALL dsInstall, IDSITE idSite FROM MLINSTALL WHERE IDINSTALL = @0
        `, [INSTALL_APP_ONLY_ID]);
        const [{ total: usersBefore }] = await harness.dataSource.query(`SELECT COUNT(*) total FROM MLUSUARIO`);

        await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: true });

        const [after] = await harness.dataSource.query(`
            SELECT DSINSTALL dsInstall, IDSITE idSite FROM MLINSTALL WHERE IDINSTALL = @0
        `, [INSTALL_APP_ONLY_ID]);
        const [{ total: usersAfter }] = await harness.dataSource.query(`SELECT COUNT(*) total FROM MLUSUARIO`);

        expect(after).toEqual(before);
        expect(Number(usersAfter)).toBe(Number(usersBefore));

        // Só MANAGEMENTNODEJS mudou nos MCMs do install — as demais colunas seguem intactas.
        const mcms = await harness.dataSource.query(`
            SELECT SNMCM snMcm, DSMCM dsMcm, STMCM stMcm, UUIDMCM uuidMcm
            FROM MLMCM WHERE IDINSTALL = @0 ORDER BY SNMCM
        `, [INSTALL_APP_ONLY_ID]);
        expect(mcms).toEqual([
            { snMcm: MCM_APP_ONLY_ATIVO, dsMcm: 'RECEPCAO', stMcm: 1, uuidMcm: 'DDDDDDD9-0000-4000-8000-000000000101' },
            { snMcm: MCM_APP_ONLY_INATIVO, dsMcm: 'GARAGEM', stMcm: 0, uuidMcm: 'DDDDDDD9-0000-4000-8000-000000000102' },
        ]);
    });

    it('retorna NotFound (via controller) quando o install não existe no legado', async () => {

        const response = await harness.controller.handleSetAppOnly({
            uuidInstall: '00000000-0000-4000-8000-000000000000',
            enabled: true,
        });

        expect(response.code).toBe(MessageBusResponseCode.NotFound);
    });
});
