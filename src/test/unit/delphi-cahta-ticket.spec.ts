import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { DelphiCahtaTicketController } from 'src/common/controllers/cahta-ticket/delphi-cahta-ticket.controller';
import { DelphiServiceTokenGuard } from 'src/common/guards/delphi-service-token.guard';
import { CahtaTicketService } from 'src/common/services/cahta-ticket/cahta-ticket.service';
import { ADMIN_TICKET_DEVICE } from 'src/common/constants/admin-ticket.constants';
import { QRCODE_DO_EQUIPAMENTO, comoOEquipamentoLe } from 'src/test/support/cahta-equipamento';

/**
 * A rota que o `GetQRCode` do Delphi passa a chamar no lugar do `AccessLayer`.
 *
 * O corpo abaixo e o `TTicket` como o `GetDefaultSerializer` do Delphi o
 * serializa no ramo `PROTOBUFFER = 0` (`Model.Transaction.pas`): todos os
 * campos, inclusive `magic` e `pwdHash` vazios, com os valores fixos de la.
 */

const TOKEN = 'token-de-teste-do-delphi';
const ROTA = '/v1/delphi/cahta-ticket';

const CORPO_DO_DELPHI = {
    seq: 2,
    ack: 1,
    deviceSeed: ADMIN_TICKET_DEVICE.seed,
    // o MLMCM.CONNID de um armario qualquer; o equipamento nao usa
    connID: '00:11:22:33:44:55',
    ticketUid: '0000000AE11F',
    deviceId: '1373137313',
    userUid: '13f1d90753',
    pwdHash: '',
    magic: '',
    secretMask: '0900',
    appSeed: ADMIN_TICKET_DEVICE.appSeed,
    accessCount: 99,
    passwordTimeout: 50,
    passwordTryCount: 3,
    datetimeStart: '2026-11-22T10:00:00.000Z',
    datetimeEnd: '2026-11-23T10:00:00.000Z',
    timeZone: -3,
    sessionTime: 15,
    phoneUid: '3D37C7996B66',
    dailyRestriction: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        .map((dayOfWeek) => ({ dayOfWeek, timeStart: '00:00', timeEnd: '23:59' })),
    doItAddress: '01',
    doItType: '61',
    doItContent: JSON.stringify({ IDTRANSACAO: 713247, IDBOX: 12, IDUSUARIO: 9 }),
};

async function montar(token: string | undefined): Promise<INestApplication> {
    const modulo = await Test.createTestingModule({
        imports: [
            ConfigModule.forRoot({
                ignoreEnvFile: true,
                load: [() => (token === undefined ? {} : { DELPHI_SERVICE_TOKEN: token })],
            }),
        ],
        controllers: [DelphiCahtaTicketController],
        providers: [CahtaTicketService, DelphiServiceTokenGuard],
    }).compile();

    const app = modulo.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    app.enableVersioning({ type: VersioningType.URI });
    await app.init();
    return app;
}

describe('POST /v1/delphi/cahta-ticket', () => {
    let app: INestApplication;
    const anterior = process.env.DELPHI_SERVICE_TOKEN;

    beforeAll(() => {
        delete process.env.DELPHI_SERVICE_TOKEN;
    });

    afterAll(() => {
        if (anterior !== undefined) {
            process.env.DELPHI_SERVICE_TOKEN = anterior;
        }
    });

    describe('com o token configurado', () => {
        beforeAll(async () => {
            app = await montar(TOKEN);
        });

        afterAll(async () => {
            await app.close();
        });

        it('aceita o TTicket do Delphi como ele e e devolve { ticket } que o equipamento abre', async () => {
            const resposta = await request(app.getHttpServer())
                .post(ROTA)
                .set('X-Delphi-Token', TOKEN)
                .send(CORPO_DO_DELPHI)
                .expect(200);

            expect(Object.keys(resposta.body)).toEqual(['ticket']);

            // o decodificador do equipamento, nao o decode() do servico
            const lido = comoOEquipamentoLe(resposta.body.ticket);

            expect(lido.ticketUid).toBe(CORPO_DO_DELPHI.ticketUid.toLowerCase());
            expect(lido.deviceUid).toBe(CORPO_DO_DELPHI.deviceId);
            expect(lido.userUid).toBe(CORPO_DO_DELPHI.userUid);
            expect(lido.accessCount).toBe(99);
            expect(lido.doitId).toBe(0x61);
            expect(lido.doit).toEqual(JSON.parse(CORPO_DO_DELPHI.doItContent));
            expect(lido.expiraEm.toISOString()).toBe(CORPO_DO_DELPHI.datetimeEnd);
        });

        it('o 00:00-23:59 do Delphi sai como o dia inteiro do AccessLayer de producao', async () => {
            const resposta = await request(app.getHttpServer())
                .post(ROTA)
                .set('X-Delphi-Token', TOKEN)
                .send(CORPO_DO_DELPHI)
                .expect(200);

            expect(comoOEquipamentoLe(resposta.body.ticket).janelaDiaria)
                .toEqual(comoOEquipamentoLe(QRCODE_DO_EQUIPAMENTO).janelaDiaria);
        });

        it('recusa sem o header', async () => {
            await request(app.getHttpServer()).post(ROTA).send(CORPO_DO_DELPHI).expect(401);
        });

        it('recusa token errado, inclusive do mesmo tamanho', async () => {
            await request(app.getHttpServer())
                .post(ROTA)
                .set('X-Delphi-Token', 'x'.repeat(TOKEN.length))
                .send(CORPO_DO_DELPHI)
                .expect(401);
        });

        it('valida o corpo depois do token', async () => {
            await request(app.getHttpServer())
                .post(ROTA)
                .set('X-Delphi-Token', TOKEN)
                .send({ ...CORPO_DO_DELPHI, deviceSeed: 'nao-e-hex' })
                .expect(400);
        });
    });

    describe('sem o token no ambiente', () => {
        beforeAll(async () => {
            app = await montar(undefined);
        });

        afterAll(async () => {
            await app.close();
        });

        it('recusa tudo, mesmo com header', async () => {
            await request(app.getHttpServer())
                .post(ROTA)
                .set('X-Delphi-Token', TOKEN)
                .send(CORPO_DO_DELPHI)
                .expect(401);
        });
    });
});
