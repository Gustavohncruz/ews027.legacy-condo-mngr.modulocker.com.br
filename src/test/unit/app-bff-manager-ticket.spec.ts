import { DataSource } from 'typeorm';
import {
    AppBffManagerTicketService,
    ManagerTicketDeniedError,
    ManagerTicketMcmError,
} from 'src/common/services/delphi/app-bff/app-bff-manager-ticket.service';
import { CahtaTicketService } from 'src/common/services/cahta-ticket/cahta-ticket.service';

/**
 * A credencial permanente do síndico, reproduzindo o `getCredencialSindico` do
 * Delphi.
 *
 * ## O que precisa estar travado aqui
 *
 * 1. **Só síndico recebe.** O QR Code abre o armário inteiro por cinco anos;
 *    emitir para quem não administra o modulocker é dar essa chave a um morador.
 * 2. **O conteúdo do `DoIt`.** É ele que a fechadura lê para saber que perfil
 *    está entrando. Perfil errado, credencial que não abre — ou que abre demais.
 */
describe('AppBffManagerTicketService', () => {
    const IDMCM = 77;
    const IDUSUARIO = 100_001;

    let gerados: Record<string, unknown>[];

    function comBanco(sindico: boolean, modulocker: unknown): AppBffManagerTicketService {
        const dataSource = {
            query: jest.fn(async (sql: string) => {
                if (sql.includes('FLUSERADM')) return sindico ? [{ IDUSUARIO }] : [];

                return modulocker ? [modulocker] : [];
            }),
        } as unknown as DataSource;

        const tickets = {
            generate: jest.fn(async (data: Record<string, unknown>) => {
                gerados.push(data);

                return { ticket: 'ticket-cbsp-em-base64' };
            }),
        } as unknown as CahtaTicketService;

        return new AppBffManagerTicketService(dataSource, tickets);
    }

    const modulocker = { CONNID: 'bc:dd:c2:d1:b8:ae', GMT: -3 };

    beforeEach(() => {
        gerados = [];
    });

    describe('quem pode receber', () => {
        it('quem nao administra o modulocker nao recebe credencial', async () => {
            await expect(
                comBanco(false, modulocker).issue({ idMcm: IDMCM, idUsuario: IDUSUARIO }),
            ).rejects.toBeInstanceOf(ManagerTicketDeniedError);
        });

        it('recusa nao chega a gerar ticket', async () => {
            await comBanco(false, modulocker)
                .issue({ idMcm: IDMCM, idUsuario: IDUSUARIO })
                .catch(() => undefined);

            expect(gerados).toHaveLength(0);
        });

        it('modulocker sem CONNID nao tem como assinar o ticket', async () => {
            await expect(
                comBanco(true, { CONNID: null, GMT: -3 })
                    .issue({ idMcm: IDMCM, idUsuario: IDUSUARIO }),
            ).rejects.toBeInstanceOf(ManagerTicketMcmError);
        });
    });

    describe('o ticket emitido', () => {
        async function emitir(): Promise<Record<string, unknown>> {
            await comBanco(true, modulocker).issue({ idMcm: IDMCM, idUsuario: IDUSUARIO });

            return gerados[0];
        }

        it('leva o perfil de sindico no DoIt', async () => {
            const dados = await emitir();

            expect(JSON.parse(String(dados.doItContent))).toEqual({
                IDMCM,
                IDUSUARIO,
                PROFILE: 2,
            });
            expect(dados.doItType).toBe('66');
        });

        it('e assinado com a conexao e o fuso do modulocker', async () => {
            const dados = await emitir();

            expect(dados.connID).toBe('bc:dd:c2:d1:b8:ae');
            expect(dados.timeZone).toBe(-3);
        });

        it('vale cinco anos', async () => {
            const dados = await emitir();

            const inicio = new Date(String(dados.datetimeStart));
            const fim = new Date(String(dados.datetimeEnd));

            expect(fim.getFullYear() - inicio.getFullYear()).toBe(5);
        });

        /** Doze dígitos hexadecimais, como o `IntToHex(id, 12)` do Delphi. */
        it('o identificador do ticket tem doze digitos hexadecimais', async () => {
            const dados = await emitir();

            expect(String(dados.ticketUid)).toMatch(/^[0-9A-F]{12}$/);
        });

        it('cada emissao sorteia um identificador novo', async () => {
            const servico = comBanco(true, modulocker);

            await servico.issue({ idMcm: IDMCM, idUsuario: IDUSUARIO });
            await servico.issue({ idMcm: IDMCM, idUsuario: IDUSUARIO });

            expect(gerados[0].ticketUid).not.toBe(gerados[1].ticketUid);
        });

        it('devolve o ticket que o gerador montou', async () => {
            const resultado = await comBanco(true, modulocker)
                .issue({ idMcm: IDMCM, idUsuario: IDUSUARIO });

            expect(resultado).toEqual({ ticket: 'ticket-cbsp-em-base64' });
        });
    });
});
