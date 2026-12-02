import { createHash } from 'crypto';
import { DataSource } from 'typeorm';
import {
    ActivationBlockedError,
    ActivationExpiredError,
    ActivationMcmWithoutManagerError,
    ActivationNotFoundError,
    ActivationNotManagerError,
    AppBffActivationService,
} from 'src/common/services/delphi/app-bff/app-bff-activation.service';
import { BusSmsService } from 'src/components/ec016.message.bus.modulocker.com.br/app-bff/bus-sms.service';

/**
 * O cadastro do morador pelo QRCode, reproduzindo o `NewUserFromQRCODE` e o
 * `Check` do Delphi.
 *
 * ## O que precisa estar travado
 *
 * **O que vai gravado não é o código, é o hash.** `ADDTOKEN` recebe
 * `sha256(telefone + código)` — o mesmo valor que o app depois apresenta e que
 * vira o usuário do Basic do `login_mobile`. Gravar o código em claro ali faria
 * o login parar de fechar, e gravar outro hash faria o cadastro travar no passo
 * seguinte sem erro visível.
 *
 * **O alfabeto do código é 0 a 8.** O `System.Random(9)` do Delphi nunca sorteia
 * o nove. Ampliar para 0–9 não quebra teste nenhum e não quebra o cadastro novo;
 * quebra a conferência dos códigos que já estão na base.
 *
 * **Sem o parâmetro de validade do condomínio a conferência recusa.** No caminho
 * vivo do Delphi o bloco que cairia em 60 minutos está comentado, e o `JOIN` sem
 * linha é o que produz a recusa. Escolher um padrão aqui deixaria passar código
 * vencido em condomínio mal cadastrado.
 */
describe('AppBffActivationService', () => {
    const IDMCM = 4001;
    const TELEFONE = '5511999990001';
    const IDUSUARIO = 100_001;

    const sindico = {
        IDGRUPOUSUARIO: 77,
        IDCIDADE: 9,
        LOGRADOURO: 'Rua das Flores',
        NUMERO: '100',
        BAIRRO: 'Centro',
        CEP: '01000000',
        APROVACAOAUTOMATICA: 1,
    };

    let executadas: { sql: string; parameters: unknown[] }[];
    let sms: { sendActivationToken: jest.Mock };
    /** O `IDUSUARIO` da conta do telefone na plataforma nova; `0` quando nao ha. */
    let idDaConta: number;

    beforeEach(() => {
        executadas = [];
        idDaConta = 0;
        sms = { sendActivationToken: jest.fn(async () => ({ code: 200, message: 'ok' })) };
    });

    /**
     * Um duplo de banco que responde por trecho de SQL. É verboso de propósito:
     * o que este cadastro faz é uma sequência de escritas em cinco tabelas, e o
     * teste precisa poder afirmar sobre cada uma.
     */
    function comBanco(overrides: Record<string, unknown[]> = {}): AppBffActivationService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[] = []) => {
                executadas.push({ sql, parameters });

                for (const [trecho, linhas] of Object.entries(overrides)) {
                    if (sql.includes(trecho)) return linhas;
                }

                if (sql.includes('FLUSERADM = 1')) return [sindico];
                if (sql.includes('SCOPE_IDENTITY')) return [{ ID: IDUSUARIO }];
                if (sql.includes('MLMCM_MLTIPOCOMPLEMENTO')) return [{ IDTIPOCOMPLEMENTO: 1, ORDEM: 1 }];

                return [];
            }),
        } as unknown as DataSource;

        /** A identidade so entra no `addToMcm`; o cadastro por SMS nao a usa. */
        const userIdentity = { ensureByPhone: jest.fn(), accountOwnerOf: jest.fn(async () => idDaConta) } as any;

        return new AppBffActivationService(
            dataSource,
            sms as unknown as BusSmsService,
            userIdentity,
            { record: jest.fn() } as any,
        );
    }

    function sqlComeçandoPor(inicio: string) {
        return executadas.find((q) => q.sql.trim().startsWith(inicio));
    }

    describe('start', () => {
        it('grava o hash do telefone com o codigo, e o codigo em claro so no TOKENEMERGENCIAL', async () => {
            await comBanco().start({ phone: TELEFONE, idMcm: IDMCM });

            const insert = executadas.find((q) => q.sql.includes('INSERT INTO MLUSUARIO ('));

            expect(insert).toBeDefined();

            const [telefone, hash, idMcm, codigo] = insert.parameters as string[];

            expect(telefone).toBe(TELEFONE);
            expect(idMcm).toBe(IDMCM);
            expect(hash).toBe(createHash('sha256').update(`${TELEFONE}${codigo}`).digest('hex'));
            expect(hash).not.toBe(codigo);
        });

        it('sorteia seis digitos, e nenhum deles e nove', async () => {
            /** Trinta rodadas: com 0–9 a chance de o nove não aparecer é desprezível. */
            for (let rodada = 0; rodada < 30; rodada += 1) {
                executadas = [];
                await comBanco().start({ phone: TELEFONE, idMcm: IDMCM });

                const insert = executadas.find((q) => q.sql.includes('INSERT INTO MLUSUARIO ('));
                const codigo = insert.parameters[3] as string;

                expect(codigo).toMatch(/^[0-8]{6}$/);
            }
        });

        it('reaproveita o usuario do mesmo telefone em vez de duplicar', async () => {
            await comBanco({ 'ORDER BY ISNULL(STUSUARIO': [{ IDUSUARIO }] })
                .start({ phone: TELEFONE, idMcm: IDMCM });

            expect(executadas.some((q) => q.sql.includes('INSERT INTO MLUSUARIO ('))).toBe(false);
            expect(sqlComeçandoPor('UPDATE MLUSUARIO')).toBeDefined();
        });

        it('entra aguardando o sindico quando o condominio nao aprova automaticamente', async () => {
            await comBanco({ 'FLUSERADM = 1': [{ ...sindico, APROVACAOAUTOMATICA: 0 }] })
                .start({ phone: TELEFONE, idMcm: IDMCM });

            const vinculo = executadas
                .find((q) => q.sql.includes('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO'));

            expect(vinculo.parameters[2]).toBe(4);
        });

        it('entra ativo quando a aprovacao e automatica', async () => {
            await comBanco().start({ phone: TELEFONE, idMcm: IDMCM });

            const vinculo = executadas
                .find((q) => q.sql.includes('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO'));

            expect(vinculo.parameters[2]).toBe(0);
        });

        /**
         * As linhas vazias de complemento são o que sustenta o passo seguinte: o
         * app recusa a resposta da conferência se algum vínculo vier sem
         * `ENDECOMPL`.
         */
        it('cria uma linha vazia de complemento por tipo do modulocker', async () => {
            await comBanco().start({ phone: TELEFONE, idMcm: IDMCM });

            expect(executadas.some((q) => q.sql.includes('INSERT INTO MLCOMPLEMENTO'))).toBe(true);
        });

        /**
         * O endereco do sindico **naquele** modulocker, e o do primeiro sindico
         * (`Model.clientUser.pas:3951` e `:4454`). Sem o filtro, o morador que
         * entrava no 1139 levava a rua do 1084, onde o sindico tambem mora.
         */
        it('copia o endereco que o sindico tem naquele modulocker, do sindico de menor id', async () => {
            await comBanco({
                'FLUSERADM = 1': [
                    { ...sindico, IDUSUARIO: 7117, LOGRADOURO: 'RUA SAO MANOEL' },
                    { ...sindico, IDUSUARIO: 83796, LOGRADOURO: 'RUA NATAL' },
                ],
            }).start({ phone: TELEFONE, idMcm: IDMCM });

            const leitura = executadas.find((q) => q.sql.includes('FLUSERADM = 1'));
            expect(leitura?.sql).toContain('MD.IDMCM = @0 AND MD.IDMCM = UE.IDMCM');
            expect(leitura?.sql).toMatch(/ORDER BY U\.IDUSUARIO\s*$/);

            const endereco = executadas.find((q) => q.sql.includes('INSERT INTO MLENDERECO'));
            expect(endereco?.parameters[0]).toBe('RUA SAO MANOEL');
        });

        it('recusa modulocker sem sindico cadastrado', async () => {
            await expect(comBanco({ 'FLUSERADM = 1': [] }).start({ phone: TELEFONE, idMcm: IDMCM }))
                .rejects.toThrow(ActivationMcmWithoutManagerError);
        });

        /**
         * O codigo sai por SMS, pelo ews003 — o mesmo caminho do ews034. Nao ha
         * escolha de canal: o ews027 assumiu o papel do Delphi de disparar o
         * codigo, e quem envia e o ews003.
         */
        it('manda o codigo por SMS, pelo ews003', async () => {
            await comBanco().start({ phone: TELEFONE, idMcm: IDMCM });

            expect(sms.sendActivationToken).toHaveBeenCalledTimes(1);
            expect(sms.sendActivationToken.mock.calls[0][0].phone).toBe(TELEFONE);
        });
    });

    /**
     * O reenvio para quem já tem cadastro.
     *
     * ## O que precisa estar travado aqui
     *
     * **O hash é sobre o telefone que recebeu a mensagem**, e não sobre o que
     * está gravado. Na troca de número é o novo que o morador vai digitar de
     * volta; usar o antigo faz a conferência recusar um código que chegou certo.
     *
     * **Cadastro bloqueado não recebe código.** Sem essa recusa, quem foi
     * excluído do condomínio volta a entrar pedindo o código por telefone.
     */
    describe('resend', () => {
        const morador = [{ IDUSUARIO, TELEFONE }];

        function updateDoToken() {
            return executadas.find((q) => q.sql.includes('SET ADDTOKEN'));
        }

        it('acha o morador pelo telefone, sem depender de modulocker', async () => {
            await comBanco({ 'NMUSUARIO IS NOT NULL': morador, 'MLGRUPOUSUARIO_MLUSUARIO': morador })
                .resend({ phone: TELEFONE });

            const busca = executadas[0];

            expect(busca.sql).toContain('NMUSUARIO IS NOT NULL');
            expect(busca.sql).toContain('ORDER BY ISNULL(STUSUARIO, 0) ASC, CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC');
            expect(busca.parameters).toEqual([TELEFONE, 0]);
        });

        /**
         * No legado o mesmo telefone tem uma linha por destinatario da conta da
         * plataforma nova. O codigo vai para a linha que o app carrega, e nao
         * para a do ultimo destinatario sincronizado.
         */
        it('com conta na plataforma nova, o empate e da linha da conta', async () => {
            idDaConta = 83796;

            await comBanco({ 'NMUSUARIO IS NOT NULL': morador, 'MLGRUPOUSUARIO_MLUSUARIO': morador })
                .resend({ phone: TELEFONE });

            expect(executadas[0].parameters).toEqual([TELEFONE, 83796]);
        });

        it('grava o hash do telefone com o codigo e manda o SMS', async () => {
            await comBanco({ 'NMUSUARIO IS NOT NULL': morador, 'MLGRUPOUSUARIO_MLUSUARIO': morador })
                .resend({ phone: TELEFONE });

            const [hash, idUsuario, idRest, codigo] = updateDoToken()!.parameters as string[];

            expect(idUsuario).toBe(IDUSUARIO);
            expect(idRest).toBe(2);
            expect(hash).toBe(createHash('sha256').update(`${TELEFONE}${codigo}`).digest('hex'));
            expect(sms.sendActivationToken)
                .toHaveBeenCalledWith({ phone: TELEFONE, token: codigo });
        });

        it('telefone sem cadastro nao gera codigo nenhum', async () => {
            await expect(comBanco().resend({ phone: TELEFONE }))
                .rejects.toBeInstanceOf(ActivationNotFoundError);

            expect(sms.sendActivationToken).not.toHaveBeenCalled();
        });

        it('cadastro bloqueado ou excluido nao recebe codigo', async () => {
            await expect(
                comBanco({ 'NMUSUARIO IS NOT NULL': morador, 'MLGRUPOUSUARIO_MLUSUARIO': [] })
                    .resend({ phone: TELEFONE }),
            ).rejects.toBeInstanceOf(ActivationBlockedError);

            expect(sms.sendActivationToken).not.toHaveBeenCalled();
        });

        /**
         * O banco aplica o `NOT IN` do proprio SQL aos vinculos dados, para o
         * teste afirmar sobre o estado e nao sobre o texto da consulta.
         */
        function comVinculos(estados: number[]): AppBffActivationService {
            const dataSource = {
                query: jest.fn(async (sql: string) => {
                    if (sql.includes('NMUSUARIO IS NOT NULL')) return morador;

                    const fora = /NOT IN \(([^)]*)\)/.exec(sql);

                    if (sql.includes('MLGRUPOUSUARIO_MLUSUARIO') && fora) {
                        const excluidos = fora[1].split(',').map(Number);
                        return estados
                            .filter((estado) => !excluidos.includes(estado))
                            .map(() => ({ IDUSUARIO }));
                    }

                    return [];
                }),
            } as unknown as DataSource;

            return new AppBffActivationService(
                dataSource,
                sms as unknown as BusSmsService,
                { ensureByPhone: jest.fn(), accountOwnerOf: jest.fn(async () => 0) } as any,
                { record: jest.fn() } as any,
            );
        }

        it('cadastro com todos os vinculos recusados nao recebe codigo', async () => {
            await expect(comVinculos([5, 5]).resend({ phone: TELEFONE }))
                .rejects.toBeInstanceOf(ActivationBlockedError);

            expect(sms.sendActivationToken).not.toHaveBeenCalled();
        });

        it('vinculos so entre excluido, bloqueado e recusado nao recebem codigo', async () => {
            await expect(comVinculos([2, 3, 5]).resend({ phone: TELEFONE }))
                .rejects.toBeInstanceOf(ActivationBlockedError);

            expect(sms.sendActivationToken).not.toHaveBeenCalled();
        });

        it('um vinculo recusado ao lado de um ativo recebe o codigo', async () => {
            await comVinculos([5, 0]).resend({ phone: TELEFONE });

            expect(sms.sendActivationToken).toHaveBeenCalled();
        });

        it('pedido sem telefone nao procura ninguem', async () => {
            await expect(comBanco().resend({ phone: '' }))
                .rejects.toBeInstanceOf(ActivationNotFoundError);

            expect(executadas).toHaveLength(0);
        });

        /**
         * O login do app de gestão (`UpdateSMSTokenByPhoneADM`,
         * `Model.clientUser.pas:2502`). O `FLMANAGEMENTAPP` conferido é o da
         * linha em que o laço parou: a primeira ativa ou, sem nenhuma, a
         * última — e por isso o `403` vem antes do `204` de inativo.
         */
        describe('login do app de gestao', () => {
            const linha = (over: Record<string, number>) => ({
                IDUSUARIO, FLMANAGEMENTAPP: 1, STUSUARIO: 0, GRUS_STUSUARIO: 0, ...over,
            });

            it('busca pelos vinculos na ordem do Delphi', async () => {
                await comBanco({ FLMANAGEMENTAPP: [linha({})] }).resend({ phone: TELEFONE, manager: true });

                const busca = executadas[0];

                expect(busca.sql).toContain('WHERE U.TELEFONE = @0 AND U.NMUSUARIO IS NOT NULL');
                expect(busca.sql.replace(/\s+/g, ' ')).toContain(
                    'ORDER BY ISNULL(U.STUSUARIO, 0) ASC, ISNULL(GRUS.FLUSERADM, 0) DESC, '
                    + 'ISNULL(GRUS.STUSUARIO, 0) ASC, U.IDUSUARIO DESC',
                );
                expect(busca.parameters).toEqual([TELEFONE]);
            });

            it('gestor habilitado e ativo recebe o codigo, com o codigo de emergencia', async () => {
                await comBanco({ FLMANAGEMENTAPP: [linha({})] }).resend({ phone: TELEFONE, manager: true });

                const [hash, idUsuario, , codigo] = updateDoToken()!.parameters as string[];

                expect(idUsuario).toBe(IDUSUARIO);
                expect(updateDoToken()!.sql).toContain('TOKENEMERGENCIAL');
                expect(hash).toBe(createHash('sha256').update(`${TELEFONE}${codigo}`).digest('hex'));
                expect(sms.sendActivationToken).toHaveBeenCalledWith({ phone: TELEFONE, token: codigo });
            });

            it('vale a primeira linha ativa, e nao a primeira linha', async () => {
                await comBanco({
                    FLMANAGEMENTAPP: [
                        linha({ IDUSUARIO: 7, GRUS_STUSUARIO: 3, FLMANAGEMENTAPP: 0 }),
                        linha({ IDUSUARIO: 8 }),
                    ],
                }).resend({ phone: TELEFONE, manager: true });

                expect(updateDoToken()!.parameters[1]).toBe(8);
            });

            it('telefone sem cadastro nao gera codigo nenhum', async () => {
                await expect(comBanco().resend({ phone: TELEFONE, manager: true }))
                    .rejects.toBeInstanceOf(ActivationNotFoundError);

                expect(sms.sendActivationToken).not.toHaveBeenCalled();
            });

            it('ativo sem o app de gestao habilitado e recusado como nao habilitado', async () => {
                await expect(
                    comBanco({ FLMANAGEMENTAPP: [linha({ FLMANAGEMENTAPP: 0 }), linha({ IDUSUARIO: 9 })] })
                        .resend({ phone: TELEFONE, manager: true }),
                ).rejects.toBeInstanceOf(ActivationNotManagerError);

                expect(sms.sendActivationToken).not.toHaveBeenCalled();
            });

            it('sem vinculo ativo, a ultima linha sem o app da nao habilitado, e nao inativo', async () => {
                await expect(
                    comBanco({
                        FLMANAGEMENTAPP: [
                            linha({ GRUS_STUSUARIO: 3 }),
                            linha({ STUSUARIO: 2, FLMANAGEMENTAPP: 0 }),
                        ],
                    }).resend({ phone: TELEFONE, manager: true }),
                ).rejects.toBeInstanceOf(ActivationNotManagerError);
            });

            it('sem vinculo ativo, a ultima linha com o app da inativo', async () => {
                await expect(
                    comBanco({
                        FLMANAGEMENTAPP: [
                            linha({ GRUS_STUSUARIO: 3, FLMANAGEMENTAPP: 0 }),
                            linha({ STUSUARIO: 2 }),
                        ],
                    }).resend({ phone: TELEFONE, manager: true }),
                ).rejects.toBeInstanceOf(ActivationBlockedError);

                expect(sms.sendActivationToken).not.toHaveBeenCalled();
            });

            it('nao passa pela busca do morador', async () => {
                await comBanco({ FLMANAGEMENTAPP: [linha({})] }).resend({ phone: TELEFONE, manager: true });

                expect(executadas.some((q) => q.sql.includes('SELECT TOP 1 IDUSUARIO FROM MLUSUARIO')))
                    .toBe(false);
            });
        });

        describe('troca de numero', () => {
            const NOVO = '5511988887777';

            it('o codigo vai para o numero novo, e o hash e sobre ele', async () => {
                await comBanco().resend({ idUsuario: String(IDUSUARIO), phone: NOVO });

                const [hash] = updateDoToken()!.parameters as string[];
                const enviado = sms.sendActivationToken.mock.calls[0][0] as { token: string };

                expect(sms.sendActivationToken)
                    .toHaveBeenCalledWith({ phone: NOVO, token: expect.any(String) });
                expect(hash).toBe(
                    createHash('sha256').update(`${NOVO}${enviado.token}`).digest('hex'),
                );
            });

            /** Quem troca de numero ja passou pelo login: o Delphi nao confere o vinculo. */
            it('nao procura o morador pelo telefone nem confere o vinculo', async () => {
                await comBanco().resend({ idUsuario: String(IDUSUARIO), phone: NOVO });

                expect(executadas.some((q) => q.sql.includes('MLGRUPOUSUARIO_MLUSUARIO')))
                    .toBe(false);
                expect(executadas.some((q) => q.sql.includes('NMUSUARIO IS NOT NULL')))
                    .toBe(false);
            });

            /**
             * `TOKENEMERGENCIAL` é a senha de abertura de emergência. O
             * `UpdateFone` do Delphi não a toca, e sobrescrevê-la aqui seria
             * efeito que o legado não tem.
             */
            it('nao mexe no codigo de emergencia', async () => {
                await comBanco().resend({ idUsuario: String(IDUSUARIO), phone: NOVO });

                expect(updateDoToken()!.sql).not.toContain('TOKENEMERGENCIAL');
            });

            it('o reenvio por telefone continua gravando o codigo de emergencia', async () => {
                await comBanco({ 'NMUSUARIO IS NOT NULL': morador, 'MLGRUPOUSUARIO_MLUSUARIO': morador })
                    .resend({ phone: TELEFONE });

                expect(updateDoToken()!.sql).toContain('TOKENEMERGENCIAL');
            });
        });
    });

    describe('check', () => {
        const HASH = createHash('sha256').update(`${TELEFONE}123456`).digest('hex');

        function comPedido(dtToken: Date, validade: string) {
            return comBanco({
                'U.ADDTOKEN = @0': [{ IDUSUARIO, DTTOKEN: dtToken.toISOString(), VALOR: validade }],
            });
        }

        it('devolve o usuario quando o codigo esta na janela do condominio', async () => {
            const agora = new Date(Date.now() - 5 * 60_000);

            await expect(comPedido(agora, '60').check(HASH)).resolves.toBe(IDUSUARIO);
        });

        it('recusa com vencimento quando passou da janela', async () => {
            const velho = new Date(Date.now() - 61 * 60_000);

            await expect(comPedido(velho, '60').check(HASH))
                .rejects.toThrow(ActivationExpiredError);
        });

        /** Sem `MLMCMPARAMETER` o `JOIN` não produz linha: é recusa, não padrão de 60. */
        it('recusa quando o condominio nao tem a validade cadastrada', async () => {
            await expect(comBanco({ 'U.ADDTOKEN = @0': [] }).check(HASH))
                .rejects.toThrow(ActivationNotFoundError);
        });
    });
});
