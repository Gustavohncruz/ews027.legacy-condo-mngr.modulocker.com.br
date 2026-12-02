import { DataSource } from 'typeorm';
import { AppBffAlertService } from 'src/common/services/delphi/app-bff/app-bff-alert.service';

/**
 * Os alertas do app, reproduzindo o `TOpenAlert.getAlert` do Delphi.
 *
 * ## O que precisa estar travado
 *
 * Esta leitura **consome**: o Delphi marca `READNOTIF = 1` em tudo que devolve,
 * e é por isso que cada alerta chega ao app uma vez só. Se o consumo sumir, a
 * mesma lista volta para sempre e o sino do app nunca zera — sem erro nenhum,
 * só um comportamento errado que ninguém associa a esta leitura.
 *
 * E o alerta **não está em colunas**: o conteúdo é o payload do push guardado
 * em `PUSHSTRING`. Dois formatos de envio conviveram e os dois seguem na base,
 * então a leitura precisa aceitar os dois.
 */
describe('AppBffAlertService', () => {
    const IDUSUARIO = 100_001;

    let queries: { sql: string; parameters: unknown[] }[];

    function comLinhas(linhas: unknown[]): AppBffAlertService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[]) => {
                queries.push({ sql, parameters });
                return sql.includes('SELECT') ? linhas : [];
            }),
        } as unknown as DataSource;

        return new AppBffAlertService(dataSource);
    }

    /** O formato atual: o bloco util e `data`, na raiz. */
    const pushAtual = {
        IDPUSHNOTIFICATION: 5001,
        IDUSUARIO,
        PUSHSTRING: JSON.stringify({
            data: {
                credentialType: '3',
                notificationId: '5001',
                title: 'Entrega disponivel',
                body: 'Sua entrega chegou.',
                transactionId: '3001',
                locker: 'Modulocker Portaria',
                box: 'A01',
                date: '24/08/2026',
                createdAt: '2026-08-24T10:30:00Z',
            },
        }),
    };

    /** O formato antigo: o mesmo bloco, aninhado sob `message`. */
    const pushAntigo = {
        IDPUSHNOTIFICATION: 5002,
        IDUSUARIO,
        PUSHSTRING: JSON.stringify({
            data: {},
            message: {
                data: {
                    title: 'Entrega antiga',
                    body: 'Formato anterior.',
                    box: 'B02',
                    date: '23/08/2026',
                    createdAt: '2026-08-23T09:00:00Z',
                },
            },
        }),
    };

    beforeEach(() => {
        queries = [];
    });

    describe('o recorte', () => {
        it('so traz alerta nao lido do proprio usuario', async () => {
            await comLinhas([]).readAlerts({ userId: String(IDUSUARIO) });

            const select = queries.find((q) => q.sql.includes('SELECT'));

            expect(select.sql).toContain('ISNULL(T.READNOTIF, 0) < 1');
            expect(select.sql).toContain('T.ISALERT = 1');
            expect(select.parameters).toContain(IDUSUARIO);
        });
    });

    describe('o consumo', () => {
        /** Sem isto o sino do app nunca zera. */
        it('marca como lido o que devolveu', async () => {
            await comLinhas([pushAtual, pushAntigo]).readAlerts({ userId: String(IDUSUARIO) });

            const update = queries.find((q) => q.sql.includes('SET READNOTIF = 1'));

            expect(update).toBeDefined();
            expect(update.parameters).toEqual([5001, 5002]);
        });

        it('nao marca nada quando nao havia alerta', async () => {
            await comLinhas([]).readAlerts({ userId: String(IDUSUARIO) });

            expect(queries.some((q) => q.sql.includes('SET READNOTIF = 1'))).toBe(false);
        });

        /** É o que mantém o `APPSTATUS` do usuário atualizado na tela de gestão. */
        it('marca o app como ativo no usuario', async () => {
            await comLinhas([]).readAlerts({ userId: String(IDUSUARIO) });

            expect(queries[0].sql).toContain('UPDATE MLUSUARIO SET IDSTAPP');
        });
    });

    describe('o desempacotamento do push', () => {
        it('le o formato atual, com data na raiz', async () => {
            const [alerta] = await comLinhas([pushAtual]).readAlerts({
                userId: String(IDUSUARIO),
            });

            expect(alerta).toMatchObject({
                id: '5001',
                kind: '3',
                title: 'Entrega disponivel',
                body: 'Sua entrega chegou.',
                deliveryId: '3001',
                modulockerDescription: 'Modulocker Portaria',
                box: 'A01',
            });
        });

        it('le o formato antigo, com data sob message', async () => {
            const [alerta] = await comLinhas([pushAntigo]).readAlerts({
                userId: String(IDUSUARIO),
            });

            expect(alerta.title).toBe('Entrega antiga');
            expect(alerta.box).toBe('B02');
        });

        /**
         * Um push malformado nao pode esconder os outros alertas do morador.
         */
        it('descarta payload ilegivel sem derrubar os demais', async () => {
            const alertas = await comLinhas([
                { IDPUSHNOTIFICATION: 5003, IDUSUARIO, PUSHSTRING: 'nao e json' },
                pushAtual,
            ]).readAlerts({ userId: String(IDUSUARIO) });

            expect(alertas).toHaveLength(1);
            expect(alertas[0].id).toBe('5001');
        });

        it('campo ausente no payload sai como vazio, nunca nulo', async () => {
            const [alerta] = await comLinhas([
                {
                    IDPUSHNOTIFICATION: 5004,
                    IDUSUARIO,
                    PUSHSTRING: JSON.stringify({ data: { date: '24/08/2026' } }),
                },
            ]).readAlerts({ userId: String(IDUSUARIO) });

            expect(alerta.title).toBe('');
            expect(alerta.body).toBe('');
            expect(alerta.box).toBe('');
        });
    });

    describe('o que o app recebe vem do push, e nao da linha', () => {

        /** O GUID que o Delphi gera, grava no push e guarda em `PUSHGUID`. */
        const GUID = '3F2504E0-4F89-11D3-9A0C-0305E82C3301';

        const comPushDoDelphi = () => comLinhas([{
            IDPUSHNOTIFICATION: 263158,
            IDUSUARIO,
            PUSHGUID: GUID,
            PUSHSTRING: JSON.stringify({
                data: {
                    credentialType: '3',
                    title: 'Alerta!',
                    body: 'A porta do Box ficou aberta.',
                    transactionId: '2523057',
                    locker: 'CONDOMINIO ISLA',
                    box: '39',
                    date: '2026-09-17T18:41:00.000Z',
                    notificationId: GUID,
                    createdAt: '1789670460',
                },
            }),
        }]);

        it('o identificador e o do push, por onde o ack procura a linha', async () => {
            const [alerta] = await comPushDoDelphi().readAlerts({ userId: String(IDUSUARIO) });

            // O ack faz `UPDATE ... WHERE PUSHGUID = @0`; um numero aqui nunca casa.
            expect(alerta.id).toBe(GUID);
        });

        it('o numero da linha vai a parte, como IDPUSHNOTIFICATION', async () => {
            const [alerta] = await comPushDoDelphi().readAlerts({ userId: String(IDUSUARIO) });

            expect(alerta.ref).toBe('263158');
        });

        it('a data sai do push, e nao e derivada do createdAt', async () => {
            const [alerta] = await comPushDoDelphi().readAlerts({ userId: String(IDUSUARIO) });

            expect(alerta.date).toBe('2026-09-17T18:41:00.000Z');
            expect(alerta.createdAt).toBe('1789670460');
        });

        it('push sem notificationId cai no PUSHGUID da linha', async () => {
            const servico = comLinhas([{
                IDPUSHNOTIFICATION: 1,
                IDUSUARIO,
                PUSHGUID: GUID,
                PUSHSTRING: JSON.stringify({
                    data: { credentialType: '3', date: '2026-09-17T18:41:00.000Z' },
                }),
            }]);

            expect((await servico.readAlerts({ userId: String(IDUSUARIO) }))[0].id).toBe(GUID);
        });
    });

});
