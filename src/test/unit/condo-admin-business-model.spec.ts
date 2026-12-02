import { DataSource } from 'typeorm';
import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import {
    CondoAdminBusinessModelConflictError,
    CondoAdminBusinessModelNotFoundError,
    CondoAdminBusinessModelRefusedError,
    CondoAdminBusinessModelService,
} from 'src/common/services/delphi/condo-admin/condo-admin-business-model.service';

/**
 * O business model dos modulockers do legado.
 *
 * ## O que precisa estar travado
 *
 * **O escopo do gestor vale para o modulocker.** Fora dele é "não encontrado",
 * e nada é escrito.
 *
 * **Toda escrita avisa o equipamento na mesma transação**, com a tarefa de
 * configuração (`TPTASK = 2`) do `IDMCM`.
 *
 * **Nada que quebre o JSON do equipamento entra na base.** O Delphi escreve o
 * `VALOR` cru no documento que o modulocker baixa; um valor que não seja JSON
 * derruba todos os parâmetros dele.
 */
describe('Business model do modulocker do legado', () => {

    const CONDO_A = 'aaaaaaaa-0000-4000-8000-000000000001';
    const MCM_A = 'dddddddd-0000-4000-8000-000000000004';

    let consultas: { sql: string; params: unknown[] }[];
    let respostas: Array<[RegExp, (params: unknown[]) => unknown]>;
    let dataSource: { query: jest.Mock; transaction: jest.Mock };
    let service: CondoAdminBusinessModelService;

    const responde = (padrao: RegExp, resposta: (params: unknown[]) => unknown) =>
        respostas.unshift([padrao, resposta]);

    const modulocker = (over: Record<string, unknown> = {}) =>
        ({ IDMCM: 10, uuidMcm: MCM_A, SNMCM: 'MLK-0001', IP: '10.0.0.1', STMCM: 0, ...over });

    const escritas = () => consultas.filter((c) => /^\s*(INSERT|UPDATE|DELETE)/.test(c.sql));
    const tarefas = () => consultas.filter((c) => /INSERT INTO MLTASKTRAY/.test(c.sql));

    beforeEach(() => {

        consultas = [];
        respostas = [];

        const executa = jest.fn(async (sql: string, params: unknown[] = []) => {

            consultas.push({ sql, params });

            for (const [padrao, resposta] of respostas)
                if (padrao.test(sql)) return resposta(params);

            return [];
        });

        dataSource = {
            query: executa,
            transaction: jest.fn(async (work: (tx: unknown) => Promise<unknown>) => work({ query: executa })),
        };

        service = new CondoAdminBusinessModelService(
            dataSource as unknown as DataSource,
            new ModulockerDispatchStatusService(dataSource as unknown as DataSource),
        );

        responde(/FROM MLMCM M/, () => [modulocker()]);
    });

    describe('escopo', () => {

        it('gestor sem condomínio não acha modulocker e não consulta a base', async () => {

            respostas = [];

            await expect(service.find(MCM_A, [])).rejects.toBeInstanceOf(CondoAdminBusinessModelNotFoundError);
            expect(consultas).toHaveLength(0);
        });

        it('modulocker fora do escopo não é alterado', async () => {

            respostas = [];

            await expect(service.update(MCM_A, 'TIMETOPICK', '30', [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminBusinessModelNotFoundError);

            expect(consultas[0].sql).toMatch(/UUIDINSTALL\)\) IN \(@1\)/);
            expect(consultas[0].params).toEqual([MCM_A, CONDO_A]);
            expect(escritas()).toHaveLength(0);
        });
    });

    describe('leitura', () => {

        it('traz os parâmetros e o andamento da última tarefa de configuração', async () => {

            responde(/SELECT CHAVE, VALOR/, () => [{ CHAVE: 'TIMETOPICK', VALOR: '30' }]);

            const view = await service.find(MCM_A, [CONDO_A]);

            const tarefa = consultas.find((c) => /FROM MLTASKTRAY/.test(c.sql));
            expect(tarefa.sql).toMatch(/AND IDMCM = @1/);
            expect(tarefa.params).toEqual([2, 10]);
            expect(view).toEqual({
                modulockerId: MCM_A,
                mlSN: 'MLK-0001',
                parameters: [{ key: 'TIMETOPICK', value: '30' }],
                sentToModulocker: { state: 'never-sent', requestedAt: null, confirmedAt: null },
            });
        });

        it('confirmado só com a confirmação da ação 5 pelo tid', async () => {

            responde(/FROM MLTASKTRAY/, () => [{ IDTASKTRAY: 900, STTASK: 2, DTTASK: new Date('2026-09-17T18:30:46Z') }]);
            responde(/FROM MLQUEUECMDTASKTRAY/, (params) => {
                expect(params).toEqual([900, 5]);
                return [{ IDMCM: 10, STCMD: 4, DTACK: new Date('2026-09-17T18:31:22Z'), STRESULT: 0 }];
            });

            const view = await service.find(MCM_A, [CONDO_A]);

            expect(view.sentToModulocker.state).toBe('confirmed');
        });
    });

    describe('escrita', () => {

        it('cria a chave e enfileira a configuração do modulocker na mesma transação', async () => {

            await service.create(MCM_A, { key: ' TIMETOPICK ', value: '30' }, [CONDO_A]);

            const insercao = escritas().find((c) => /INSERT INTO MLPARAMETROOPERACIONAL/.test(c.sql));
            expect(insercao.params).toEqual(['TIMETOPICK', 10, '30']);
            expect(tarefas().map((c) => c.params)).toEqual([[2, 0, null, 10, 'ews027 condoAdminBusinessModel']]);
            expect(dataSource.transaction).toHaveBeenCalledTimes(1);
        });

        it('recusa chave que já existe', async () => {

            responde(/SELECT 1 found/, () => [{ found: 1 }]);

            await expect(service.create(MCM_A, { key: 'TIMETOPICK', value: '30' }, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminBusinessModelConflictError);
            expect(escritas()).toHaveLength(0);
        });

        it('altera o valor e enfileira a configuração', async () => {

            responde(/SELECT 1 found/, () => [{ found: 1 }]);

            await service.update(MCM_A, 'TIMETOPICK', '45', [CONDO_A]);

            const alteracao = escritas().find((c) => /UPDATE MLPARAMETROOPERACIONAL/.test(c.sql));
            expect(alteracao.params).toEqual([10, 'TIMETOPICK', '45']);
            expect(tarefas()).toHaveLength(1);
        });

        it('alterar ou remover chave que não existe é "não encontrado"', async () => {

            await expect(service.update(MCM_A, 'NAOEXISTE', '1', [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminBusinessModelNotFoundError);
            await expect(service.remove(MCM_A, 'NAOEXISTE', [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminBusinessModelNotFoundError);
            expect(escritas()).toHaveLength(0);
        });

        it('remove a chave e enfileira a configuração', async () => {

            responde(/SELECT 1 found/, () => [{ found: 1 }]);

            await service.remove(MCM_A, 'TIMETOPICK', [CONDO_A]);

            const remocao = escritas().find((c) => /DELETE FROM MLPARAMETROOPERACIONAL/.test(c.sql));
            expect(remocao.params).toEqual([10, 'TIMETOPICK']);
            expect(tarefas()).toHaveLength(1);
        });
    });

    describe('o que o equipamento consegue ler', () => {

        it.each([
            ['texto sem aspas', 'abc'],
            ['número pela metade', '1,'],
            ['vazio', ''],
            ['maior que a coluna', '1'.repeat(101)],
        ])('recusa valor %s', async (_, value) => {

            responde(/SELECT 1 found/, () => [{ found: 1 }]);

            await expect(service.update(MCM_A, 'TIMETOPICK', value, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminBusinessModelRefusedError);
            expect(escritas()).toHaveLength(0);
        });

        it.each(['30', '"texto"', 'true'])('aceita o valor JSON %s', async (value) => {

            responde(/SELECT 1 found/, () => [{ found: 1 }]);

            await service.update(MCM_A, 'TIMETOPICK', value, [CONDO_A]);

            expect(tarefas()).toHaveLength(1);
        });

        it('CONTACTPHONE vai entre aspas: aceita texto livre, recusa aspas', async () => {

            responde(/SELECT 1 found/, () => [{ found: 1 }]);

            await service.update(MCM_A, 'CONTACTPHONE', '+55 (11) 2268 4800', [CONDO_A]);
            await expect(service.update(MCM_A, 'CONTACTPHONE', '11 "9"', [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminBusinessModelRefusedError);

            expect(tarefas()).toHaveLength(1);
        });

        it.each([['vazia', '  '], ['com aspas', 'A"B']])('recusa chave %s', async (_, key) => {

            await expect(service.create(MCM_A, { key, value: '1' }, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminBusinessModelRefusedError);
            expect(escritas()).toHaveLength(0);
        });
    });

    describe('reenvio', () => {

        it('enfileira a configuração sem escrever parâmetro', async () => {

            await service.send(MCM_A, [CONDO_A]);

            expect(tarefas()).toHaveLength(1);
            expect(escritas().filter((c) => /MLPARAMETROOPERACIONAL/.test(c.sql))).toHaveLength(0);
        });

        it.each([['sem IP', { IP: null }], ['desativado', { STMCM: 1 }]])('recusa o modulocker %s', async (_, over) => {

            responde(/FROM MLMCM M/, () => [modulocker(over)]);

            await expect(service.send(MCM_A, [CONDO_A])).rejects.toBeInstanceOf(CondoAdminBusinessModelRefusedError);
            expect(tarefas()).toHaveLength(0);
        });
    });
});
