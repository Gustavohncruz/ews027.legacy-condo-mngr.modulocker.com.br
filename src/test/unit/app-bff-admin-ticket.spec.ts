import { DataSource } from 'typeorm';
import {
    AdminTicketBoxError,
    AppBffAdminTicketService,
} from 'src/common/services/delphi/app-bff/app-bff-admin-ticket.service';
import {
    ADMIN_TICKET_ACCESS_COUNT,
    ADMIN_TICKET_DOIT_ADDRESS,
    ADMIN_TICKET_SESSION_TIME,
    AdminTicketCommand,
    CAHTA_QRCODE_CONN_ID,
} from 'src/common/constants/admin-ticket.constants';
import { CahtaTicketService } from 'src/common/services/cahta-ticket/cahta-ticket.service';

/**
 * A `TAG` dos tickets de entrega do gestor.
 *
 * O `Collect`, o `AddItem` e o `BoxResolve` do Delphi
 * (`Model.Transaction.pas:1378`, `:1843` e `:2304`) nao conferem a `TAG`: ela
 * vai como veio ao `box` do ticket, e o Delphi responde 200 com `Ticket` mesmo
 * com `TAG` 0. Recusar aqui era o 400 "Box Invalido." que o comparador achou.
 * So o console da plataforma recusa a caixa ausente.
 */
describe('AppBffAdminTicketService', () => {

    const IDTRANSACAO = 555;
    const SINDICO = 7770;

    let executadas: { sql: string; params: unknown[] }[];
    let gerar: jest.Mock;
    let service: AppBffAdminTicketService;

    beforeEach(() => {
        executadas = [];
        gerar = jest.fn(async () => ({ ticket: 'QR' }));

        const dataSource = {
            query: jest.fn(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('FROM MLLOCACAO')) return [{ IDMCM: 1139, IDBOX: 42 }];
                if (sql.includes('M.CONNID')) {
                    return [{ CONNID: 'conn', SNMCM: 'SN-1', GMT: -3, UUIDUSUARIO: '{ABC}' }];
                }
                if (sql.includes('SCOPE_IDENTITY')) return [{ ID: 1 }];
                return [];
            }),
        } as unknown as DataSource;

        service = new AppBffAdminTicketService(dataSource, { generate: gerar } as unknown as CahtaTicketService);
    });

    const caixaDoTicket = () => JSON.parse(gerar.mock.calls[0][0].doItContent).box;

    it.each([
        ['collect', (s: AppBffAdminTicketService) => s.collect(IDTRANSACAO, SINDICO, 0)],
        ['addItem', (s: AppBffAdminTicketService) => s.addItem(IDTRANSACAO, SINDICO, 0)],
        ['boxResolve', (s: AppBffAdminTicketService) => s.boxResolve(IDTRANSACAO, SINDICO, 0)],
    ])('%s com TAG 0 emite o ticket com box 0, como o Delphi', async (_nome, chamar) => {
        const resposta = await chamar(service);

        expect(resposta.ticket).toBe('QR');
        expect(caixaDoTicket()).toBe(0);
    });

    it('a TAG que veio vai ao box do ticket', async () => {
        await service.addItem(IDTRANSACAO, SINDICO, 7);

        expect(caixaDoTicket()).toBe(7);
    });

    it.each([
        ['collectFromPlatform', (s: AppBffAdminTicketService) => s.collectFromPlatform(IDTRANSACAO, null, 0)],
        ['addItemFromPlatform', (s: AppBffAdminTicketService) => s.addItemFromPlatform(IDTRANSACAO, null, 0)],
    ])('%s, do console, continua recusando a caixa ausente', async (_nome, chamar) => {
        await expect(chamar(service)).rejects.toBeInstanceOf(AdminTicketBoxError);

        expect(executadas).toHaveLength(0);
    });

    describe('abertura para inspeção pelo console', () => {

        const ADMIN = '{11111111-2222-4333-8444-555555555555}';

        beforeEach(() => {
            (service as any).dataSource.query.mockImplementation(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('FROM MLMCM')) return [{ CONNID: 'conn', SNMCM: 'SN-1', GMT: -3 }];
                return [];
            });
        });

        it('emite o ticket 0x74 com o DoIt do contrato e sem gravar em tabela', async () => {

            const antes = Date.now();
            const resposta = await service.inspectionOpenFromPlatform(1139, ADMIN, 7, 2);

            const pedido = gerar.mock.calls[0][0];
            const doIt = JSON.parse(pedido.doItContent);

            expect(pedido.doItType).toBe(AdminTicketCommand.INSPECTION_OPEN);
            expect(pedido.doItType).toBe('74');
            expect(pedido.doItAddress).toBe(ADMIN_TICKET_DOIT_ADDRESS);
            expect(pedido.connID).toBe(CAHTA_QRCODE_CONN_ID);
            expect(pedido.accessCount).toBe(ADMIN_TICKET_ACCESS_COUNT);
            expect(pedido.sessionTime).toBe(ADMIN_TICKET_SESSION_TIME);
            expect(pedido.timeZone).toBe(-3);

            expect(Object.keys(doIt).sort()).toEqual(['admin', 'expiresAt', 'serialNumber', 'tag']);
            expect(doIt.serialNumber).toBe('SN-1');
            expect(doIt.admin).toBe('11111111-2222-4333-8444-555555555555');
            expect(doIt.tag).toBe(7);
            expect(doIt.expiresAt).toBe(resposta.expiresAt.toISOString());
            expect(pedido.datetimeEnd).toBe(doIt.expiresAt);

            const duasHoras = 2 * 3_600_000;
            expect(resposta.expiresAt.getTime()).toBeGreaterThanOrEqual(antes + duasHoras);
            expect(resposta.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + duasHoras);
            expect(resposta.ticket).toBe('QR');
            expect(resposta.serialNumber).toBe('SN-1');
            expect(executadas.some((e) => /INSERT|UPDATE/.test(e.sql))).toBe(false);
        });
    });
});
