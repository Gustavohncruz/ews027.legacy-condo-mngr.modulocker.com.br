import { CondoLegacyService, idSiteDoDelphi } from 'src/common/services/delphi/condo/condo-legacy.service';
import { MlInstall } from 'src/common/models/delphi/Condo/condo.entity';

/**
 * O IDSITE do condominio criado sem um, como o MCMManut gera
 * (`ufrmModulocker.pas`, `edtRazaoSocialExit`):
 *
 * ```pascal
 * DSINSTALL := RemoveAcento(RAZAOSOCIAL);
 * IDSITE := PegarInicias(DSINSTALL) + '-' + FormatDateTime('YYMMDD', Now);
 * ```
 */
describe('IDSITE do condominio, como o Delphi', () => {

    /** 01/10/2026 01:30 UTC ainda e 30/09 em Brasilia. */
    const VIRADA_DO_DIA = new Date('2026-10-01T01:30:00.000Z');
    const MEIO_DO_DIA = new Date('2026-10-01T15:00:00.000Z');

    describe('a regra', () => {
        it('as iniciais da razao social e a data YYMMDD', () => {
            expect(idSiteDoDelphi('CONDOMINIO RESIDENCIAL ALFA', MEIO_DO_DIA)).toBe('CRA-261001');
        });

        it('a data e a de Brasilia, e nao a UTC', () => {
            expect(idSiteDoDelphi('CONDOMINIO ALFA', VIRADA_DO_DIA)).toBe('CA-260930');
        });

        /** O campo da razao social no MCMManut e `CharCase = ecUpperCase`. */
        it('as iniciais saem em maiusculas', () => {
            expect(idSiteDoDelphi('condominio alfa', MEIO_DO_DIA)).toBe('CA-261001');
        });

        it('a inicial acentuada sai sem acento', () => {
            expect(idSiteDoDelphi('EDIFÍCIO ÉDEN ÁGUA', MEIO_DO_DIA)).toBe('EEA-261001');
        });

        /** O `PegarInicias` pega o caractere depois do branco, seja ele qual for. */
        it('digito e pontuacao depois de espaco tambem entram', () => {
            expect(idSiteDoDelphi('RESIDENCIAL 2 (TORRE B)', MEIO_DO_DIA)).toBe('R2(B-261001');
        });

        it('espaco repetido entra como inicial, como no Delphi', () => {
            expect(idSiteDoDelphi('CONDOMINIO  ALFA', MEIO_DO_DIA)).toBe('C A-261001');
        });
    });

    describe('na gravacao', () => {
        function servico(idSitesExistentes: string[]) {
            const gravados: unknown[] = [];

            const manager = {
                findOne: jest.fn(async () => ({ idCidade: 1 })),
                count: jest.fn(async (_entity: unknown, options: { where: { site: string } }) =>
                    idSitesExistentes.includes(options.where.site) ? 1 : 0),
                save: jest.fn(async (entity: unknown) => {
                    gravados.push(entity);
                    return entity;
                }),
            };

            const dataSource = {
                transaction: jest.fn(async (fn: (m: unknown) => unknown) => fn(manager)),
            };

            const repo = { findOne: jest.fn(async () => null) };

            const service = new CondoLegacyService(repo as any, dataSource as any);

            const install = () => gravados.find((entity) => entity instanceof MlInstall) as MlInstall;

            return { service, install };
        }

        function dto(idSite?: string) {
            return {
                uuidInstall: '11111111-1111-1111-1111-111111111111',
                razaosocial: 'Condominio Alfa',
                cnpj: '00000000000000',
                idSite,
                endereco: {
                    logradouro: 'RUA', numero: '1', complemento: '', bairro: 'CENTRO', cep: '00000000',
                    cidade: { dsCidade: 'SAO PAULO', codCidade: 1, uf: { dsUf: 'SP' } },
                },
                tipoComplemento: [],
            } as any;
        }

        beforeEach(() => {
            jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
            jest.setSystemTime(MEIO_DO_DIA);
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        it('sem IDSITE no pedido, grava o do Delphi', async () => {
            const { service, install } = servico([]);

            const resposta = await service.insertCondoInfo(dto());

            expect(install().site).toBe('CA-261001');
            expect(resposta.idSite).toBe('CA-261001');
        });

        it('so quando colide com um IDSITE existente ganha -2', async () => {
            const { service, install } = servico(['CA-261001']);

            await service.insertCondoInfo(dto());

            expect(install().site).toBe('CA-261001-2');
        });

        it('e segue contando enquanto colidir', async () => {
            const { service, install } = servico(['CA-261001', 'CA-261001-2', 'CA-261001-3']);

            await service.insertCondoInfo(dto());

            expect(install().site).toBe('CA-261001-4');
        });

        it('o IDSITE que vem no pedido e gravado como veio', async () => {
            const { service, install } = servico([]);

            await service.insertCondoInfo(dto('SITE-INFORMADO'));

            expect(install().site).toBe('SITE-INFORMADO');
        });
    });
});
