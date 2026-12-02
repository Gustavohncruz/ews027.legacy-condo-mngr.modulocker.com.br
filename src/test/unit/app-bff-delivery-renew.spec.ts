import { DataSource } from 'typeorm';
import {
    AppBffDeliveryRenewService,
    DeliveryNotFoundError,
    DeliveryNotRenewableError,
} from 'src/common/services/delphi/app-bff/app-bff-delivery-renew.service';

/**
 * O pedido de renovação de prazo, reproduzindo o `TRenewTransaction.Renew` do
 * Delphi.
 *
 * ## O que precisa estar travado aqui
 *
 * 1. **Pedir duas vezes não enfileira duas vezes.** O síndico toca no botão, a
 *    tela demora, ele toca de novo — e o equipamento receberia dois comandos.
 * 2. **A escrita é uma só.** Enfileirar sem marcar deixa a entrega com o estado
 *    antigo na tela e um comando pendente no banco.
 * 3. **Estado fechado é recusa de negócio**, com a mensagem que vai para a tela.
 */
describe('AppBffDeliveryRenewService', () => {
    const IDTRANSACAO = 6001;

    let queries: { sql: string; parameters: unknown[] }[];

    /**
     * O duble responde por trecho de SQL: a leitura da entrega, a consulta da
     * fila e as escritas. `transaction` executa o callback com o mesmo duble,
     * que é o que o TypeORM faz com o manager.
     */
    function comBanco(entrega: unknown, naFila: unknown): AppBffDeliveryRenewService {
        const query = jest.fn(async (sql: string, parameters: unknown[]) => {
            queries.push({ sql, parameters });

            if (sql.includes('FROM MLTRANSACAO')) return entrega ? [entrega] : [];
            if (sql.includes('FROM MLQUEUECMD')) return naFila ? [naFila] : [];

            return [];
        });

        const dataSource = {
            query,
            transaction: jest.fn(async (run: (manager: unknown) => Promise<void>) =>
                run({ query })),
        } as unknown as DataSource;

        return new AppBffDeliveryRenewService(dataSource);
    }

    const emAberto = { IDTRANSACAO, STTRANSACAO: 4, IDUSUARIODEST: 900, IDMCM: 77 };

    function sqlDe(trecho: string): { sql: string; parameters: unknown[] } | undefined {
        return queries.find((query) => query.sql.includes(trecho));
    }

    beforeEach(() => {
        queries = [];
    });

    describe('quando nao da para renovar', () => {
        /**
         * Locacao encerrada e entrega morta, qualquer que seja o status: a
         * caixa ja voltou para o predio e pode ter outra encomenda dentro.
         */
        it('locacao encerrada nao renova, mesmo com status em aberto', async () => {
            const servico = comBanco(
                { ...emAberto, STTRANSACAO: 0, DHFIM: new Date('2026-08-12T16:03:00Z') },
                null,
            );

            await expect(servico.renew({ deliveryId: String(IDTRANSACAO), notes: '' }))
                .rejects.toBeInstanceOf(DeliveryNotRenewableError);

            expect(sqlDe('INSERT INTO MLQUEUECMD')).toBeUndefined();
        });

        it('entrega inexistente e nao encontrada', async () => {
            await expect(
                comBanco(null, null).renew({ deliveryId: String(IDTRANSACAO), notes: '' }),
            ).rejects.toBeInstanceOf(DeliveryNotFoundError);
        });

        it.each([5, 6, 7, 9, 10, 12, 15, 16])(
            'estado %i nao admite renovacao',
            async (estado) => {
                await expect(
                    comBanco({ ...emAberto, STTRANSACAO: estado }, null)
                        .renew({ deliveryId: String(IDTRANSACAO), notes: '' }),
                ).rejects.toBeInstanceOf(DeliveryNotRenewableError);
            },
        );

        it('recusa nao escreve nada', async () => {
            await comBanco({ ...emAberto, STTRANSACAO: 5 }, null)
                .renew({ deliveryId: String(IDTRANSACAO), notes: '' })
                .catch(() => undefined);

            expect(sqlDe('INSERT INTO MLQUEUECMD')).toBeUndefined();
        });
    });

    describe('o pedido', () => {
        it('enfileira o comando que o servico de fila do Delphi consome', async () => {
            await comBanco(emAberto, null).renew({
                deliveryId: String(IDTRANSACAO),
                notes: 'morador viajando',
            });

            const insercao = sqlDe('INSERT INTO MLQUEUECMD');

            expect(insercao?.parameters).toEqual([
                'http://127.0.0.1',
                '/modulockerrest/v1/api/transaction/renew',
                77,
                JSON.stringify({ IDTRANSACAO, OBS: 'morador viajando' }),
                IDTRANSACAO,
                900,
            ]);
        });

        it('marca a entrega como renovacao pedida', async () => {
            await comBanco(emAberto, null)
                .renew({ deliveryId: String(IDTRANSACAO), notes: '' });

            const atualizacao = sqlDe('UPDATE T SET T.STTRANSACAO');

            expect(atualizacao?.sql).toContain('T.STTRANSACAO IN (0, 4)');
            /** Sem a locacao viva a marca nao sai: e o mesmo recorte da leitura. */
            expect(atualizacao?.sql).toContain('L.DHFIM IS NULL');
            expect(atualizacao?.parameters).toEqual([14, IDTRANSACAO]);
        });

        /**
         * A validade nova volta na hora, como no Delphi: `agora +
         * CAHTAVALIDITYMIN` do modulocker, arredondado pelo `RoundData`. Quem
         * efetiva a renovação continua sendo a fila — o que a tela mostra
         * enquanto isso é este valor.
         */
        it('responde com a validade nova, arredondada como o RoundData', async () => {
            jest.useFakeTimers().setSystemTime(new Date('2026-09-22T14:04:47.000Z'));

            const resposta = await comBanco({ ...emAberto, CAHTAVALIDITYMIN: 4320 }, null)
                .renew({ deliveryId: String(IDTRANSACAO), notes: 'motivo' });

            expect(resposta).toEqual({
                deliveryId: String(IDTRANSACAO),
                notes: 'motivo',
                expiresAt: '2026-09-25T14:30:00.000Z',
            });

            jest.useRealTimers();
        });

        /**
         * Os três recortes do `RoundData`: minuto acima de 30 sobe a hora,
         * entre 1 e 29 vai para 30, e em ponto fica onde está. Segundo e
         * milissegundo sempre zeram.
         */
        it.each([
            ['2026-09-22T10:04:47.000Z', '2026-09-22T10:30:00.000Z'],
            ['2026-09-22T10:31:12.500Z', '2026-09-22T11:00:00.000Z'],
            ['2026-09-22T10:30:09.000Z', '2026-09-22T10:30:00.000Z'],
            ['2026-09-22T10:00:31.000Z', '2026-09-22T10:00:00.000Z'],
        ])('%s vira %s', async (agora, esperado) => {
            jest.useFakeTimers().setSystemTime(new Date(agora));

            const resposta = await comBanco({ ...emAberto, CAHTAVALIDITYMIN: 0 }, null)
                .renew({ deliveryId: String(IDTRANSACAO), notes: '' });

            expect(resposta.expiresAt).toBe(esperado);

            jest.useRealTimers();
        });

        /** A leitura precisa trazer o prazo do modulocker, senão não há conta. */
        it('le o CAHTAVALIDITYMIN do modulocker da locacao', async () => {
            await comBanco(emAberto, null)
                .renew({ deliveryId: String(IDTRANSACAO), notes: '' });

            const leitura = sqlDe('FROM MLTRANSACAO');

            expect(leitura?.sql).toContain('MCM.CAHTAVALIDITYMIN');
            expect(leitura?.sql).toContain('JOIN MLMCM MCM');
        });
    });

    describe('pedir de novo o que ja esta na fila', () => {
        const jaPedida = { ...emAberto, STTRANSACAO: 14 };

        it('nao enfileira outro comando', async () => {
            await comBanco(jaPedida, { IDQUEUECMD: 10, STCMD: 0 })
                .renew({ deliveryId: String(IDTRANSACAO), notes: '' });

            expect(sqlDe('INSERT INTO MLQUEUECMD')).toBeUndefined();
        });

        it('rearma o comando que a fila deu por perdido', async () => {
            await comBanco(jaPedida, { IDQUEUECMD: 10, STCMD: 8 })
                .renew({ deliveryId: String(IDTRANSACAO), notes: '' });

            const rearme = sqlDe('UPDATE MLQUEUECMD');

            expect(rearme?.sql).toContain('STCMD = 0, ATTEMPTS = 0');
            expect(rearme?.parameters).toEqual([10]);
        });

        /**
         * O app le a fila como sempre leu: o recorte do comando mais recente e
         * so do console (ver `renewFromPlatform`).
         */
        it('o app le a fila sem escolher o comando mais recente', async () => {
            await comBanco(jaPedida, { IDQUEUECMD: 10, STCMD: 0 })
                .renew({ deliveryId: String(IDTRANSACAO), notes: '' });

            const consulta = sqlDe('FROM MLQUEUECMD');

            expect(consulta?.sql).not.toContain('TOP 1');
            expect(consulta?.sql).not.toContain('ORDER BY');
        });

        /**
         * Estado 14 sem nada na fila é entrega que perdeu o comando — aí o
         * pedido vale, senão ela nunca mais renovaria.
         */
        it('estado de renovacao sem comando na fila enfileira de novo', async () => {
            await comBanco(jaPedida, null)
                .renew({ deliveryId: String(IDTRANSACAO), notes: '' });

            expect(sqlDe('INSERT INTO MLQUEUECMD')).toBeDefined();
        });
    });

    /**
     * O caminho do console: as mesmas recusas e as mesmas escritas do app, e so
     * o comando mais recente da fila conta.
     */
    describe('pelo console', () => {
        const jaPedida = { ...emAberto, STTRANSACAO: 14 };

        /**
         * A entrega junta um comando por pedido — o Delphi devolve ao estado
         * anterior quando a fila falha, e o proximo pedido enfileira outro. So
         * o mais recente diz o que esta na fila agora.
         */
        it('olha so o comando mais recente da entrega', async () => {
            await comBanco(jaPedida, { IDQUEUECMD: 10, STCMD: 0 })
                .renewFromPlatform(IDTRANSACAO, '');

            const consulta = sqlDe('FROM MLQUEUECMD');

            expect(consulta?.sql).toContain('SELECT TOP 1');
            expect(consulta?.sql).toContain('ORDER BY Q.IDQUEUECMD DESC');
            expect(consulta?.parameters).toEqual([IDTRANSACAO, '/modulockerrest/v1/api/transaction/renew']);
        });

        it('rearma o comando mais recente, se foi ele que falhou', async () => {
            await comBanco(jaPedida, { IDQUEUECMD: 12, STCMD: 8 })
                .renewFromPlatform(IDTRANSACAO, '');

            expect(sqlDe('UPDATE MLQUEUECMD')?.parameters).toEqual([12]);
            expect(sqlDe('INSERT INTO MLQUEUECMD')).toBeUndefined();
        });

        it('enfileira e marca como o app', async () => {
            await comBanco(emAberto, null).renewFromPlatform(IDTRANSACAO, 'pedido do backoffice');

            expect(sqlDe('INSERT INTO MLQUEUECMD')?.parameters).toEqual([
                'http://127.0.0.1',
                '/modulockerrest/v1/api/transaction/renew',
                77,
                JSON.stringify({ IDTRANSACAO, OBS: 'pedido do backoffice' }),
                IDTRANSACAO,
                900,
            ]);
            expect(sqlDe('UPDATE T SET T.STTRANSACAO')?.parameters).toEqual([14, IDTRANSACAO]);
        });

        it('recusa estado fechado como o app', async () => {
            await expect(
                comBanco({ ...emAberto, STTRANSACAO: 5 }, null).renewFromPlatform(IDTRANSACAO, ''),
            ).rejects.toBeInstanceOf(DeliveryNotRenewableError);
        });

        it('responde com a mesma validade calculada do app', async () => {
            jest.useFakeTimers().setSystemTime(new Date('2026-09-22T14:04:47.000Z'));

            const resposta = await comBanco({ ...emAberto, CAHTAVALIDITYMIN: 4320 }, null)
                .renewFromPlatform(IDTRANSACAO, 'motivo');

            expect(resposta).toEqual({
                deliveryId: String(IDTRANSACAO),
                notes: 'motivo',
                expiresAt: '2026-09-25T14:30:00.000Z',
            });

            jest.useRealTimers();
        });
    });
});
