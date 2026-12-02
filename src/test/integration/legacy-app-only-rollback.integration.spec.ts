import { MessageBusResponseCode } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';
import { LegacyAppOnlyService } from 'src/common/services/legacy-import/legacy-app-only.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    INSTALL_APP_ONLY_ID,
    INSTALL_APP_ONLY_UUID,
    INSTALL_OUTRO_ID,
    MCM_APP_ONLY_ATIVO,
    MCM_APP_ONLY_INATIVO,
    USER_DOIS_INSTALLS_ID,
    USER_OUTRO_INSTALL_ID,
    USER_POR_ENDERECO_ID,
    USER_POR_GRUPO_ID,
    USER_SEM_VINCULO_ID,
    seedAppOnlyCondos,
    seedAppOnlyUsers,
} from '../fixtures/legacy-app-only.fixture';

/**
 * Rollback da T8 em `MLUSUARIO` — decisão de 2026-08-12 (`ESTADO-2026-08-12` §4.1).
 *
 * **O que esta suíte prova, e o que ela não pode provar.** Existe uma trigger no
 * Delphi que propaga `MLMCM.MANAGEMENTNODEJS = 1` para os usuários do MCM. Se
 * ela é simétrica no `0` **não se sabe, e nenhum teste daqui pode decidir**: o
 * harness monta o schema por `synchronize` sobre as entidades (PROTOCOLO §5.3),
 * então não há trigger nenhuma no container. O que se prova é que o rollback do
 * ews027 **não depende** dessa resposta — ele mesmo grava `0` nos usuários dos
 * MCMs do install, e a ativação segue sem tocar `MLUSUARIO`.
 *
 * Suíte separada de `legacy-app-only.integration.spec.ts`, que continua intacta.
 */

jest.setTimeout(600_000);

interface UserFlagRow {
    idUsuario: number;
    managementNodeJs: number;
}

describe('LegacyAppOnlyService · rollback em MLUSUARIO (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let appOnly: LegacyAppOnlyService;

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        appOnly = harness.moduleRef.get(LegacyAppOnlyService);
        await seedAppOnlyCondos(harness.dataSource);
        await seedAppOnlyUsers(harness.dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    async function readUserFlags(): Promise<UserFlagRow[]> {
        return harness.dataSource.query(`
            SELECT IDUSUARIO idUsuario, MANAGEMENTNODEJS managementNodeJs
            FROM MLUSUARIO ORDER BY IDUSUARIO
        `);
    }

    async function readMcmFlags(idInstall: number): Promise<{ snMcm: string; managementNodeJs: number }[]> {
        return harness.dataSource.query(`
            SELECT SNMCM snMcm, MANAGEMENTNODEJS managementNodeJs
            FROM MLMCM WHERE IDINSTALL = @0 ORDER BY SNMCM
        `, [idInstall]);
    }

    /**
     * Estado de partida do rollback: tudo marcado, MCMs e usuários — é o que a
     * ativação (e a trigger) deixa. Sem isto o teste passaria sem exercitar nada,
     * pela mesma razão que a task manda forçar `0` antes de testar a ativação.
     */
    beforeEach(async () => {
        await harness.dataSource.query(`UPDATE MLMCM SET MANAGEMENTNODEJS = 1`);
        await harness.dataSource.query(`UPDATE MLUSUARIO SET MANAGEMENTNODEJS = 1`);
    });

    it('zera MLUSUARIO dos usuários do install — pelos dois caminhos de vínculo', async () => {

        const response = await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: false });

        expect(response.code).toBe(MessageBusResponseCode.Ok);

        const flags = new Map((await readUserFlags()).map((row) => [row.idUsuario, row.managementNodeJs]));
        expect(flags.get(USER_POR_ENDERECO_ID)).toBe(0);   // MLUSUARIO_MLENDERECO
        expect(flags.get(USER_POR_GRUPO_ID)).toBe(0);      // cadeia de grupo
        expect(flags.get(USER_DOIS_INSTALLS_ID)).toBe(0);
    });

    it('não toca usuário de outro install nem usuário sem vínculo com MCM', async () => {

        await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: false });

        const flags = new Map((await readUserFlags()).map((row) => [row.idUsuario, row.managementNodeJs]));
        expect(flags.get(USER_OUTRO_INSTALL_ID)).toBe(1);
        expect(flags.get(USER_SEM_VINCULO_ID)).toBe(1);

        // e os MCMs do outro install seguem intactos
        expect(await readMcmFlags(INSTALL_OUTRO_ID)).toEqual([
            { snMcm: 'MCM-OUTRO-01', managementNodeJs: 1 },
        ]);
    });

    it('a ativação (enabled: true) continua sem escrever em MLUSUARIO — é a trigger que propaga', async () => {

        await harness.dataSource.query(`UPDATE MLUSUARIO SET MANAGEMENTNODEJS = 0`);

        const response = await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: true });

        expect(response.code).toBe(MessageBusResponseCode.Ok);
        expect(response.payload.users).toBeUndefined();

        // Nenhum usuário subiu para 1 pelo caminho do ews027.
        expect((await readUserFlags()).every((row) => row.managementNodeJs === 0)).toBe(true);
    });

    it('devolve no payload a auditoria de MLUSUARIO — escopo, antes e depois', async () => {

        const response = await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: false });

        // 3 usuários no escopo: endereço, grupo e o que mora nos dois installs.
        expect(response.payload.users).toEqual({ scoped: 3, before: 3, after: 0 });
    });

    it('é transacional junto com MLMCM: falha depois do UPDATE em MLUSUARIO não deixa nada gravado', async () => {

        const dataSource = (appOnly as any).dataSource;
        const originalCreateQueryRunner = dataSource.createQueryRunner.bind(dataSource);

        jest.spyOn(dataSource, 'createQueryRunner').mockImplementationOnce(() => {
            const runner = originalCreateQueryRunner();
            const originalQuery = runner.query.bind(runner);
            let userUpdated = false;

            runner.query = (async (sql: string, params?: unknown[]) => {
                if (typeof sql === 'string' && sql.includes('UPDATE MLUSUARIO')) {
                    userUpdated = true;
                    return originalQuery(sql, params);
                }
                if (userUpdated) throw new Error('falha simulada depois do UPDATE em MLUSUARIO');
                return originalQuery(sql, params);
            }) as typeof runner.query;

            return runner;
        });

        await expect(
            appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: false }),
        ).rejects.toThrow('falha simulada depois do UPDATE em MLUSUARIO');

        // As duas escritas voltam atrás: mesma transação, mesmo rollback.
        expect(await readMcmFlags(INSTALL_APP_ONLY_ID)).toEqual([
            { snMcm: MCM_APP_ONLY_ATIVO, managementNodeJs: 1 },
            { snMcm: MCM_APP_ONLY_INATIVO, managementNodeJs: 1 },
        ]);
        const flags = new Map((await readUserFlags()).map((row) => [row.idUsuario, row.managementNodeJs]));
        expect(flags.get(USER_POR_ENDERECO_ID)).toBe(1);
        expect(flags.get(USER_POR_GRUPO_ID)).toBe(1);
    });

    it('é idempotente: rodar o rollback duas vezes não muda o resultado', async () => {

        await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: false });
        const second = await appOnly.setAppOnly({ uuidInstall: INSTALL_APP_ONLY_UUID, enabled: false });

        expect(second.code).toBe(MessageBusResponseCode.Ok);
        expect(second.payload.users).toEqual({ scoped: 3, before: 0, after: 0 });

        const flags = new Map((await readUserFlags()).map((row) => [row.idUsuario, row.managementNodeJs]));
        expect(flags.get(USER_POR_ENDERECO_ID)).toBe(0);
        expect(flags.get(USER_POR_GRUPO_ID)).toBe(0);
        expect(flags.get(USER_OUTRO_INSTALL_ID)).toBe(1);
    });
});
