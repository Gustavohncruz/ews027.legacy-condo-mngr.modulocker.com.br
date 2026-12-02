import { DataSource } from 'typeorm';
import {
    AppBffDeliveryStatusService,
    DeliveryStatusEmptyRequestError,
} from 'src/common/services/delphi/app-bff/app-bff-delivery-status.service';
import { AppBffStatusService } from 'src/common/services/delphi/app-bff/app-bff-status.service';

/**
 * A sondagem que mantém a lista do app atualizada, reproduzindo o
 * `TGetStatusTransaction.getTransaction` do Delphi.
 *
 * ## O que precisa estar travado aqui
 *
 * 1. **Os identificadores vão por parâmetro.** O Delphi monta o `IN` concatenando
 *    texto; aqui cada entrega é um parâmetro, e o que não for inteiro não entra
 *    na consulta.
 * 2. **Corpo vazio é recusa**, e não lista vazia — é o que o app espera para
 *    saber que a sondagem não valeu.
 */
describe('AppBffDeliveryStatusService', () => {
    let queries: { sql: string; parameters: unknown[] }[];

    function comLinhas(
        linhas: unknown[],
        appVersion = '',
    ): AppBffDeliveryStatusService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[]) => {
                queries.push({ sql, parameters });

                return sql.includes('APPVERSION') ? [{ APPVERSION: appVersion }] : linhas;
            }),
        } as unknown as DataSource;

        return new AppBffDeliveryStatusService(dataSource, new AppBffStatusService(dataSource));
    }

    const linha = { IDTRANSACAO: 4001, STTRANSACAO: 4, NMUSUARIO: 'Morador de Teste' };

    beforeEach(() => {
        queries = [];
    });

    describe('a lista que chega', () => {
        it('cada entrega vira um parametro da consulta', async () => {
            await comLinhas([]).readStatus({ deliveryIds: ['4001', '4002'] });

            expect(queries[0].sql).toContain('T.IDTRANSACAO IN (@0, @1)');
            expect(queries[0].parameters).toEqual([4001, 4002]);
        });

        /** Texto no lugar do identificador nao pode virar pedaco de SQL. */
        it('descarta identificador que nao e inteiro positivo', async () => {
            await comLinhas([]).readStatus({
                deliveryIds: ['4001', 'nao-e-numero', '0', '-3'],
            });

            expect(queries[0].parameters).toEqual([4001]);
        });

        it('corpo sem nenhuma entrega e recusa, e nao lista vazia', async () => {
            await expect(comLinhas([]).readStatus({ deliveryIds: [] }))
                .rejects.toBeInstanceOf(DeliveryStatusEmptyRequestError);
        });

        it('corpo so com lixo tambem e recusa', async () => {
            await expect(comLinhas([]).readStatus({ deliveryIds: ['abc'] }))
                .rejects.toBeInstanceOf(DeliveryStatusEmptyRequestError);
        });
    });

    describe('o que volta', () => {
        it('devolve o estado e o nome do destinatario', async () => {
            const [status] = await comLinhas([linha]).readStatus({ deliveryIds: ['4001'] });

            expect(status).toEqual({ id: '4001', status: '4', usedBy: 'Morador de Teste' });
        });

        it('destinatario sem nome sai vazio, nunca nulo', async () => {
            const [status] = await comLinhas([{ ...linha, NMUSUARIO: null }])
                .readStatus({ deliveryIds: ['4001'] });

            expect(status.usedBy).toBe('');
        });

        it('aparelho antigo recebe o estado 14 como 4', async () => {
            const [status] = await comLinhas([{ ...linha, STTRANSACAO: 14 }], '2.1.0')
                .readStatus({ deliveryIds: ['4001'], requesterId: '900' });

            expect(status.status).toBe('4');
        });
    });
});
