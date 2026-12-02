import { DataSource } from 'typeorm';
import { AppBffPendingService } from 'src/common/services/delphi/app-bff/app-bff-pending.service';
import { BusFcmMessageService } from 'src/components/ec016.message.bus.modulocker.com.br/fcm-message/fcm-message.service';

/**
 * As autorizacoes que esperam o sindico, reproduzindo `TApprovedUSers`
 * (`Model.clientUser.pas:7960` e `:8057`).
 *
 * ## O que precisa estar travado
 *
 * **Recusar nao e aprovar com o valor trocado.** A aprovacao solta o vinculo e
 * reativa o cadastro; a recusa marca `STUSUARIO = 5` no vinculo e, quando nao
 * sobra vinculo valido, **apaga o morador do legado** — conta, credenciais,
 * transacoes e historico. Escrever as duas como a
 * mesma chamada, que foi o que eu tinha feito antes de ler o fonte, deixa a
 * recusa sem efeito nenhum alem de um estado que ninguem le.
 *
 * **So o cadastro em `IDSTAPP = 3` tem o GUID trocado.** Quem ja estava dentro
 * mantem a chave: trocar invalidaria a senha de retirada que o aparelho guarda.
 *
 * **O `IDSTAPP` depende do tamanho do token.** Mais de 20 caracteres entra como
 * `2`; sem token, como `1`. E o criterio do Delphi, e o app le esse campo.
 *
 * **A fila do equipamento vai uma vez por lote, com o primeiro morador**, e
 * falha dela nao derruba a decisao — que ja esta gravada.
 *
 * **O morador e avisado da decisao pelo push**: `stUser 0` a todo aprovado e
 * `stUser 5` ao recusado, antes de o apagamento levar o token. Sem token nao
 * sai, e falha do envio tambem nao derruba a decisao.
 */
describe('AppBffPendingService', () => {
    const IDUSUARIO = 100001;
    const IDMCM = 4001;

    let dataSource: { query: jest.Mock };
    let fcm: { sendAdmAuthorization: jest.Mock };
    let userIdentity: { accountOwnerOf: jest.Mock };
    let service: AppBffPendingService;
    let executadas: { sql: string; params: unknown[] }[];
    let restantes: number;

    beforeEach(() => {
        executadas = [];
        restantes = 0;
        dataSource = {
            query: jest.fn(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('SELECT TOKEN')) {
                    return [{ TOKEN: 'x'.repeat(40), TELEFONE: '5511999990001', IDUSUARIO, IDSTAPP: 3 }];
                }
                if (sql.includes('AS RESTANTES')) return [{ RESTANTES: restantes }];
                return undefined;
            }),
        };
        fcm = {
            sendAdmAuthorization: jest.fn(async () => {
                executadas.push({ sql: 'PUSH', params: [] });
                return { success: true };
            }),
        };
        userIdentity = { accountOwnerOf: jest.fn(async () => 0) };
        service = new AppBffPendingService(
            dataSource as unknown as DataSource,
            fcm as unknown as BusFcmMessageService,
            userIdentity as any,
        );
    });

    const sqls = () => executadas.map((e) => e.sql);

    const TOKEN = 'x'.repeat(40);

    /** O sindico logado, que o legado registra em `IDUSUARIOREST`. */
    const SINDICO = 7770;

    it('lista quem esta em 3 ou em 4, com os campos que a tela mostra', async () => {
        dataSource.query.mockResolvedValueOnce([{
            IDUSUARIO, NMUSUARIO: 'Fulano', TELEFONE: '5511999990001',
            IDMCM, DSMCM: 'Portaria', DSCOMPLEMENTO: 'APTO', VLCOMPLEMENTO: '101',
        }]);

        const lista = await service.list('CNP-260511');

        expect(dataSource.query.mock.calls[0][1]).toEqual(['CNP-260511', 4, 3]);
        expect(lista[0]).toEqual({
            userId: String(IDUSUARIO), mcmRef: String(IDMCM), name: 'Fulano',
            phone: '5511999990001', complement: 'APTO 101', mcmName: 'Portaria',
        });
    });

    /**
     * O Delphi concatena os degraus do complemento numa string so, em
     * `CP.ORDEM` — `APTO 101 BLOCO A`. Uma linha por degrau vira um pendente.
     */
    it('junta os degraus do complemento num texto so', async () => {
        dataSource.query.mockResolvedValueOnce([
            {
                IDUSUARIO, NMUSUARIO: 'Fulano', TELEFONE: '5511999990001',
                IDMCM, DSMCM: 'Portaria', DSCOMPLEMENTO: 'APTO', VLCOMPLEMENTO: '101',
            },
            {
                IDUSUARIO, NMUSUARIO: 'Fulano', TELEFONE: '5511999990001',
                IDMCM, DSMCM: 'Portaria', DSCOMPLEMENTO: 'BLOCO', VLCOMPLEMENTO: 'A',
            },
        ]);

        const lista = await service.list('CNP-260511');

        expect(lista).toHaveLength(1);
        expect(lista[0].complement).toBe('APTO 101 BLOCO A');
    });

    /** Capturado no Delphi de dev: valor vazio deixa o espaco, e nada e aparado. */
    it('valor vazio deixa o espaco, como o Delphi', async () => {
        dataSource.query.mockResolvedValueOnce([
            {
                IDUSUARIO, NMUSUARIO: 'Fulano', TELEFONE: '5511999990001',
                IDMCM, DSMCM: 'Portaria', DSCOMPLEMENTO: 'APTO', VLCOMPLEMENTO: '',
            },
            {
                IDUSUARIO, NMUSUARIO: 'Fulano', TELEFONE: '5511999990001',
                IDMCM, DSMCM: 'Portaria', DSCOMPLEMENTO: 'TORRE', VLCOMPLEMENTO: null,
            },
        ]);

        const [pendente] = await service.list('CNP-260511');

        expect(pendente.complement).toBe('APTO  TORRE ');
    });

    describe('aprovar', () => {

        it('solta o vinculo daquele modulocker com quem decidiu registrado', async () => {
            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], true, SINDICO);

            const update = executadas.find((e) => e.sql.includes('MLGRUPOUSUARIO_MLUSUARIO GU'));
            expect(update?.sql).toContain('IDREST = 2');
            expect(update?.params).toEqual([IDUSUARIO, IDMCM, 0, SINDICO]);
        });

        it('cadastro esperando ganha GUID novo, e o IDSTAPP sai do tamanho do token', async () => {
            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], true, SINDICO);

            const update = executadas.find((e) => e.sql.includes('UPDATE MLUSUARIO'));
            expect(update).toBeDefined();
            // token com 40 caracteres -> entra como 2
            expect(update?.params?.[1]).toBe(2);
            expect(String(update?.params?.[2])).toMatch(/^[0-9a-f-]{36}$/);
        });

        it('cadastro que ja estava dentro nao tem o GUID trocado', async () => {
            dataSource.query.mockImplementation(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('SELECT TOKEN')) return [{ TOKEN: 'abc', IDSTAPP: 1 }];
                return undefined;
            });

            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], true, SINDICO);

            expect(sqls().some((s) => s.includes('UPDATE MLUSUARIO'))).toBe(false);
        });

        it('solta junto os vinculos em 3, como o Delphi faz', async () => {
            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], true, SINDICO);

            expect(sqls().some((s) => s.includes('WHERE STUSUARIO = 3'))).toBe(true);
        });

        it('avisa o equipamento uma vez, e falha da fila nao derruba a decisao', async () => {
            dataSource.query.mockImplementation(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('MLTASKTRAY')) throw new Error('fila fora');
                if (sql.includes('SELECT TOKEN')) return [{ TOKEN: 'abc', IDSTAPP: 1 }];
                return undefined;
            });

            await expect(
                service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], true, SINDICO),
            ).resolves.toBe(1);

            expect(sqls().filter((s) => s.includes('MLTASKTRAY'))).toHaveLength(1);
        });

        it('avisa o morador com stUser 0 e o token dele', async () => {
            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], true, SINDICO);

            expect(fcm.sendAdmAuthorization).toHaveBeenCalledTimes(1);
            expect(fcm.sendAdmAuthorization).toHaveBeenCalledWith({
                application: 'modulocker-condo',
                token: TOKEN,
                correlationId: String(IDUSUARIO),
                stUser: 0,
            });
        });

        it('avisa tambem quem ja estava dentro, como o Delphi', async () => {
            dataSource.query.mockImplementation(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('SELECT TOKEN')) return [{ TOKEN: 'abc', IDSTAPP: 1 }];
                return undefined;
            });

            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], true, SINDICO);

            expect(fcm.sendAdmAuthorization).toHaveBeenCalledWith(
                expect.objectContaining({ token: 'abc', stUser: 0 }),
            );
        });

        it('sem token nao avisa, e a aprovacao segue', async () => {
            dataSource.query.mockImplementation(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('SELECT TOKEN')) return [{ TOKEN: null, IDSTAPP: 3 }];
                return undefined;
            });

            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], true, SINDICO);

            expect(fcm.sendAdmAuthorization).not.toHaveBeenCalled();
            expect(sqls().some((s) => s.includes('UPDATE MLUSUARIO'))).toBe(true);
        });

        it('push que estoura nao derruba a aprovacao', async () => {
            fcm.sendAdmAuthorization.mockRejectedValue(new Error('barramento fora'));

            await expect(
                service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], true, SINDICO),
            ).resolves.toBe(1);

            expect(sqls().some((s) => s.includes('UPDATE MLUSUARIO'))).toBe(true);
            expect(sqls().some((s) => s.includes('WHERE STUSUARIO = 3'))).toBe(true);
        });
    });

    describe('recusar', () => {

        it('marca o vinculo com 5, e nao com 0', async () => {
            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], false, SINDICO);

            const update = executadas.find((e) => e.sql.includes('MLGRUPOUSUARIO_MLUSUARIO GU'));
            expect(update?.params).toEqual([IDUSUARIO, IDMCM, 5, SINDICO]);
        });

        it('sem outro vinculo valido, apaga o morador do legado', async () => {
            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], false, SINDICO);

            const apaga = executadas.find((e) => e.sql.includes('DELETE FROM MLUSUARIO WHERE'));
            expect(apaga).toBeDefined();

            for (const tabela of [
                'MLCREDENCIAL', 'MLLOGTRANSACAO', 'MLLOCACAO', 'MLTRANSACAO',
                'MLUSUARIOADMACESSO', 'MLUSUARIO_MLENDERECO',
                'MLGRUPOUSUARIO_MLUSUARIO', 'MLUSUARIO_MLINTEGRADOR',
            ]) {
                expect(apaga?.sql).toContain(tabela);
            }

            expect(apaga?.sql).toContain('ROLLBACK TRAN');
        });

        it('com vinculo valido em outro modulocker, so o vinculo e recusado', async () => {
            restantes = 1;

            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], false, SINDICO);

            const contagem = executadas.find((e) => e.sql.includes('AS RESTANTES'));
            expect(contagem?.params).toEqual([IDUSUARIO, 5]);
            expect(sqls().some((s) => s.includes('DELETE FROM MLUSUARIO WHERE'))).toBe(false);
        });

        /**
         * Os vinculos dos condominios da plataforma nova ficam nas linhas dos
         * destinatarios; a linha da conta pode ficar so com o recusado e,
         * apagada, levava o login da pessoa nos dois lados.
         */
        it('a linha da conta da plataforma nova nao e apagada', async () => {
            userIdentity.accountOwnerOf.mockResolvedValue(IDUSUARIO);

            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], false, SINDICO);

            expect(userIdentity.accountOwnerOf).toHaveBeenCalledWith('5511999990001');
            expect(sqls().some((s) => s.includes('DELETE FROM MLUSUARIO WHERE'))).toBe(false);
            expect(sqls().some((s) => s.includes('SET GU.STUSUARIO'))).toBe(true);
        });

        it('nao reativa cadastro nem avisa o equipamento', async () => {
            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], false, SINDICO);

            expect(sqls().some((s) => s.includes('UPDATE MLUSUARIO SET IDSTAPP'))).toBe(false);
            expect(sqls().some((s) => s.includes('MLTASKTRAY'))).toBe(false);
        });

        it('avisa o morador com stUser 5 antes de apagar', async () => {
            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], false, SINDICO);

            expect(fcm.sendAdmAuthorization).toHaveBeenCalledWith({
                application: 'modulocker-condo',
                token: TOKEN,
                correlationId: String(IDUSUARIO),
                stUser: 5,
            });

            const push = sqls().indexOf('PUSH');
            const apaga = sqls().findIndex((s) => s.includes('DELETE FROM MLUSUARIO WHERE'));
            expect(push).toBeGreaterThanOrEqual(0);
            expect(push).toBeLessThan(apaga);
        });

        it('sem token nao avisa, e a recusa segue', async () => {
            dataSource.query.mockImplementation(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('SELECT TOKEN')) return [{ TOKEN: '' }];
                if (sql.includes('AS RESTANTES')) return [{ RESTANTES: 0 }];
                return undefined;
            });

            await service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], false, SINDICO);

            expect(fcm.sendAdmAuthorization).not.toHaveBeenCalled();
            expect(sqls().some((s) => s.includes('DELETE FROM MLUSUARIO WHERE'))).toBe(true);
        });

        it('push que devolve falha nao derruba a recusa', async () => {
            fcm.sendAdmAuthorization.mockResolvedValue({ success: false, error: 'Erro ao enviar FCM' });

            await expect(
                service.decide([{ userId: String(IDUSUARIO), mcmRef: String(IDMCM) }], false, SINDICO),
            ).resolves.toBe(1);

            expect(sqls().some((s) => s.includes('DELETE FROM MLUSUARIO WHERE'))).toBe(true);
        });
    });

    it('item sem usuario ou sem modulocker nao vira escrita', async () => {
        await expect(service.decide([{ userId: '', mcmRef: '' }], true, SINDICO)).resolves.toBe(0);

        expect(dataSource.query).not.toHaveBeenCalled();
    });
});
