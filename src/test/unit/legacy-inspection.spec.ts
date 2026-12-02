import { DataSource } from 'typeorm';
import {
    LegacyInspectionNotFoundError,
    LegacyInspectionService,
} from 'src/common/services/delphi/legacy-inspection/legacy-inspection.service';
import { AppBffAdminTicketService } from 'src/common/services/delphi/app-bff/app-bff-admin-ticket.service';
import { BusWppMessageService } from 'src/components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service';
import { LegacyInspectionOpenDto } from 'src/common/controllers/legacy-inspection/types/legacy-inspection.dto';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

/**
 * A abertura para inspeção pelo console.
 *
 * O que precisa estar travado: o modulocker sai do serial **dentro do escopo
 * de condomínio** de quem pediu — fora dele é 404, e escopo vazio nem consulta
 * o banco — e o QR por WhatsApp não volta na resposta.
 */
describe('LegacyInspectionService', () => {

    const ADMIN = '11111111-2222-4333-8444-555555555555';
    const SERIAL = '0AD8DF00000001';
    const escopo = ['aaaaaaaa-0000-4000-8000-000000000001'];
    const pedido = { serialNumber: SERIAL, tag: 7, expiresIntervalHours: 2 };
    const expiresAt = new Date('2026-11-19T15:00:00.000Z');

    let dataSource: { query: jest.Mock };
    let ticketService: { inspectionOpenFromPlatform: jest.Mock };
    let wpp: { sendDevTechnicianQrcode: jest.Mock };
    let service: LegacyInspectionService;

    beforeEach(() => {
        dataSource = { query: jest.fn().mockResolvedValue([{ IDMCM: 1139 }]) };
        ticketService = {
            inspectionOpenFromPlatform: jest.fn().mockResolvedValue({ ticket: 'QR-INSP', serialNumber: SERIAL, expiresAt }),
        };
        wpp = { sendDevTechnicianQrcode: jest.fn().mockResolvedValue({ success: true }) };

        service = new LegacyInspectionService(
            dataSource as unknown as DataSource,
            ticketService as unknown as AppBffAdminTicketService,
            wpp as unknown as BusWppMessageService,
        );
    });

    it('resolve o modulocker pelo serial e devolve ticket, serial e validade ISO', async () => {

        const resposta = await service.open(pedido, ADMIN, escopo);

        const [sql, params] = dataSource.query.mock.calls[0];
        expect(sql).toContain('M.SNMCM = @0');
        expect(sql).toContain('I.UUIDINSTALL IN (TRY_CONVERT(uniqueidentifier, @1))');
        expect(params).toEqual([SERIAL, escopo[0]]);
        expect(ticketService.inspectionOpenFromPlatform).toHaveBeenCalledWith(1139, ADMIN, 7, 2);
        expect(resposta).toEqual({ ticket: 'QR-INSP', serialNumber: SERIAL, expiresAt: expiresAt.toISOString() });
    });

    it('backoffice, sem escopo, não recorta por condomínio', async () => {

        await service.open(pedido, ADMIN, undefined);

        const [sql, params] = dataSource.query.mock.calls[0];
        expect(sql).not.toContain('UUIDINSTALL');
        expect(params).toEqual([SERIAL]);
    });

    it('serial fora do escopo responde não encontrado e não emite ticket', async () => {

        dataSource.query.mockResolvedValue([]);

        await expect(service.open(pedido, ADMIN, escopo)).rejects.toBeInstanceOf(LegacyInspectionNotFoundError);
        expect(ticketService.inspectionOpenFromPlatform).not.toHaveBeenCalled();
    });

    it('escopo vazio é gestor sem condomínio: nem consulta o banco', async () => {

        await expect(service.open(pedido, ADMIN, [])).rejects.toBeInstanceOf(LegacyInspectionNotFoundError);
        expect(dataSource.query).not.toHaveBeenCalled();
    });

    it('por WhatsApp envia o QR e responde sem o ticket', async () => {

        const resposta = await service.openByWhatsapp(pedido, { phone: '5511999990000' }, ADMIN, escopo);

        expect(wpp.sendDevTechnicianQrcode).toHaveBeenCalledWith({
            to: '5511999990000',
            qrcode: 'QR-INSP',
            serialNumber: SERIAL,
            description: 'Inspeção: abrir box 7 | validade 2h',
        });
        expect(resposta).toEqual({ serialNumber: SERIAL, expiresAt: expiresAt.toISOString() });
        expect(resposta).not.toHaveProperty('ticket');
    });

    it('falha quando o WhatsApp recusa', async () => {

        wpp.sendDevTechnicianQrcode.mockResolvedValue({ success: false });

        await expect(service.openByWhatsapp(pedido, { phone: '5511999990000' }, ADMIN, escopo))
            .rejects.toThrow('Falha ao enviar o QR code por WhatsApp');
    });
});

describe('LegacyInspectionOpenDto', () => {

    const base = { serialNumber: '0AD8DF00000001', tag: 1, expiresIntervalHours: 1 };

    const erros = async (corpo: object) =>
        (await validate(plainToInstance(LegacyInspectionOpenDto, corpo))).length;

    it('aceita userId ou guest, um só', async () => {

        expect(await erros({ ...base, userId: 'u-1' })).toBe(0);
        expect(await erros({ ...base, guest: { name: 'Ana', phone: '5511999990000' } })).toBe(0);
    });

    it('recusa nenhum ou os dois destinatários', async () => {

        expect(await erros(base)).toBeGreaterThan(0);
        expect(await erros({ ...base, userId: 'u-1', guest: { name: 'Ana', phone: '5511999990000' } })).toBeGreaterThan(0);
    });

    it.each([
        ['tag 0', { tag: 0 }],
        ['tag fracionada', { tag: 1.5 }],
        ['validade 0', { expiresIntervalHours: 0 }],
        ['serial vazio', { serialNumber: '' }],
    ])('recusa %s', async (_nome, extra) => {

        expect(await erros({ ...base, userId: 'u-1', ...extra })).toBeGreaterThan(0);
    });
});
