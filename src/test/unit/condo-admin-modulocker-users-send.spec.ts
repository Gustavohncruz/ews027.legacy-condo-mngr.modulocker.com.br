import { DataSource } from 'typeorm';
import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import {
    CondoAdminModulockerNotFoundError,
    CondoAdminModulockerRefusedError,
    CondoAdminModulockerUsersSendService,
} from 'src/common/services/delphi/condo-admin/condo-admin-modulocker-users-send.service';

/**
 * O envio forçado de usuários a um modulocker do legado.
 *
 * ## O que precisa estar travado
 *
 * **O escopo do gestor vale para o modulocker.** Gestor sem condomínio, ou
 * modulocker de condomínio alheio, é "não encontrado", e nada é enfileirado.
 *
 * **O pedido é a linha que o MCMManut grava.** `TPTASK = 1`, o `IDMCM` do
 * equipamento e o primeiro síndico ativo em `IDUSUARIO`; sem IP, desativado
 * ou sem síndico, o pedido é recusado em vez de ficar parado na fila.
 *
 * **O andamento é o da última tarefa de usuários daquele `IDMCM`.**
 */
describe('Envio forçado de usuários ao modulocker do legado', () => {

    const CONDO_A = 'aaaaaaaa-0000-4000-8000-000000000001';
    const CONDO_B = 'bbbbbbbb-0000-4000-8000-000000000002';
    const MCM_A = 'dddddddd-0000-4000-8000-000000000004';

    let consultas: { sql: string; params: unknown[] }[];
    let respostas: Array<[RegExp, (params: unknown[]) => unknown]>;
    let dataSource: { query: jest.Mock; transaction: jest.Mock };
    let service: CondoAdminModulockerUsersSendService;

    const responde = (padrao: RegExp, resposta: (params: unknown[]) => unknown) =>
        respostas.unshift([padrao, resposta]);

    const modulocker = (over: Record<string, unknown> = {}) =>
        ({ IDMCM: 10, uuidMcm: MCM_A, SNMCM: 'MLK-0001', IP: '10.0.0.1', STMCM: 0, ...over });

    const insercoes = () => consultas.filter((c) => /INSERT INTO MLTASKTRAY/.test(c.sql));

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

        service = new CondoAdminModulockerUsersSendService(
            dataSource as unknown as DataSource,
            new ModulockerDispatchStatusService(dataSource as unknown as DataSource),
        );
    });

    describe('escopo', () => {

        it('gestor sem condomínio não acha modulocker e não consulta a base', async () => {

            await expect(service.send(MCM_A, [])).rejects.toBeInstanceOf(CondoAdminModulockerNotFoundError);
            expect(consultas).toHaveLength(0);
        });

        it('impõe os condomínios da sessão na busca do modulocker', async () => {

            await expect(service.send(MCM_A, [CONDO_A, CONDO_B])).rejects.toBeInstanceOf(CondoAdminModulockerNotFoundError);

            const [busca] = consultas;
            expect(busca.sql).toMatch(/UUIDINSTALL\)\) IN \(@1, @2\)/);
            expect(busca.params).toEqual([MCM_A, CONDO_A, CONDO_B]);
            expect(insercoes()).toHaveLength(0);
        });

        it('o backoffice alcança qualquer modulocker', async () => {

            await expect(service.status(MCM_A, undefined)).rejects.toBeInstanceOf(CondoAdminModulockerNotFoundError);

            expect(consultas[0].sql).toMatch(/AND 1 = 1/);
            expect(consultas[0].params).toEqual([MCM_A]);
        });
    });

    describe('pedido', () => {

        it('grava a tarefa de usuários com o IDMCM e o primeiro síndico ativo', async () => {

            responde(/FROM MLMCM M/, () => [modulocker()]);
            responde(/FLUSERADM, 0\) = 1/, () => [{ IDUSUARIO: 55 }]);

            await service.send(MCM_A, [CONDO_A]);

            const [insercao] = insercoes();
            expect(insercao.params).toEqual([1, 0, 55, 10, 'ews027 condoAdminUsersSend']);
            expect(dataSource.transaction).toHaveBeenCalledTimes(1);
        });

        it.each([
            ['sem IP', { IP: null }],
            ['com IP zerado', { IP: '0.0.0.0' }],
            ['desativado', { STMCM: 1 }],
        ])('recusa o modulocker %s', async (_, over) => {

            responde(/FROM MLMCM M/, () => [modulocker(over)]);

            await expect(service.send(MCM_A, [CONDO_A])).rejects.toBeInstanceOf(CondoAdminModulockerRefusedError);
            expect(insercoes()).toHaveLength(0);
        });

        it('recusa o modulocker sem síndico ativo', async () => {

            responde(/FROM MLMCM M/, () => [modulocker()]);

            await expect(service.send(MCM_A, [CONDO_A]))
                .rejects.toThrow('Não foi localizado nenhum usuário ADM');
            expect(insercoes()).toHaveLength(0);
        });
    });

    describe('andamento', () => {

        it('lê a última tarefa de usuários pelo IDMCM', async () => {

            responde(/FROM MLMCM M/, () => [modulocker()]);

            const view = await service.status(MCM_A, [CONDO_A]);

            const tarefa = consultas.find((c) => /FROM MLTASKTRAY/.test(c.sql));
            expect(tarefa.sql).toMatch(/AND IDMCM = @1/);
            expect(tarefa.params).toEqual([1, 10]);
            expect(view).toEqual({
                modulockerId: MCM_A,
                mlSN: 'MLK-0001',
                sentToModulocker: { state: 'never-sent', requestedAt: null, confirmedAt: null },
            });
        });

        it('confirmado só com a confirmação do tid do comando', async () => {

            const dtAck = new Date('2026-09-24T00:00:18.510Z');

            responde(/FROM MLMCM M/, () => [modulocker()]);
            responde(/FROM MLTASKTRAY/, () => [{ IDTASKTRAY: 900, STTASK: 2, DTTASK: new Date('2026-09-24T00:00:01Z') }]);
            responde(/FROM MLQUEUECMDTASKTRAY/, () => [{ IDMCM: 10, STCMD: 4, DTACK: dtAck, STRESULT: 0 }]);

            const view = await service.status(MCM_A, [CONDO_A]);

            expect(view.sentToModulocker).toEqual({
                state: 'confirmed',
                requestedAt: new Date('2026-09-24T00:00:01Z'),
                confirmedAt: dtAck,
            });
        });
    });
});
