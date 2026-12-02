import { DataSource } from 'typeorm';
import {
    AppBffUserSaveService,
    AppUserSaveRefusedError,
} from 'src/common/services/delphi/app-bff/app-bff-user-save.service';
import { AppUserSaveRequest } from 'src/components/ec016.message.bus.modulocker.com.br/ews027/app-user/app-user-save.interface';

/**
 * A gravação do morador vinda do `PUT /clientUserApp`, reproduzindo o
 * `TclientUserApp.Update`.
 *
 * ## O que precisa estar travado
 *
 * **A chave de dados é lida, não gerada.** Ela já foi sorteada no passo
 * anterior, e o app guarda o que este passo devolve. Gerar outra aqui faria o
 * aparelho ficar com uma chave que não abre senha de retirada nenhuma — e sem
 * erro visível, porque a senha só falha na hora de retirar.
 *
 * **Gravar não é avisar.** O `MLUSUARIO` atualizado deixa o morador no banco e
 * mais nada: quem leva a novidade ao armário é a fila de comandos legada. Sem a
 * linha em `MLTASKTRAY`, o cadastro termina com sucesso para o app e o morador
 * simplesmente não existe no equipamento — sem erro em lugar nenhum.
 *
 * **O complemento é conferido contra o padrão do modulocker**, com as
 * tolerâncias do Delphi (`Model.clientUser.pas:5930-6075`): tipo marcado
 * `SOMENTENUMERO` aceita tudo e grava `'0'` no que não é número; os demais
 * aceitam um dos valores cadastrados, ou passam quando o valor enviado ou o do
 * padrão é vazio (morador antigo, anterior ao padrão).
 */
describe('AppBffUserSaveService', () => {
    const IDUSUARIO = 100_001;
    const IDMCM = 4001;
    const GUID = 'a'.repeat(64);

    let executadas: { sql: string; parameters: unknown[] }[];

    beforeEach(() => {
        executadas = [];
    });

    const OUTRO_IDMCM = 4002;

    /** Complementos ja gravados, por modulocker: o que a edicao compara. */
    type Gravados = Record<number, { IDCOMPLEMENTO: number; VLCOMPLEMENTO: string }[]>;

    function comPadrao(
        padrao: unknown[],
        gravados: Gravados = {},
        aprovacaoAutomatica = 0,
    ): AppBffUserSaveService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[] = []) => {
                executadas.push({ sql, parameters });

                if (sql.includes('SELECT GUID')) return [{ GUID }];
                if (sql.includes('MLMCM_COMPLEMENTOPADRAO')) return padrao;
                if (sql.includes('FROM MLCOMPLEMENTO C')) return gravados[parameters[1] as number] ?? [];
                if (sql.includes('SELECT ISNULL(APROVACAOAUTOMATICA'))
                    return [{ APROVACAOAUTOMATICA: aprovacaoAutomatica }];

                /** So o modulocker do legado tem linha em `MLMCM`. */
                if (sql.includes('SELECT IDMCM FROM MLMCM'))
                    return [IDMCM, OUTRO_IDMCM].includes(parameters[0] as number)
                        ? [{ IDMCM: parameters[0] }] : [];

                return [];
            }),
        } as unknown as DataSource;

        return new AppBffUserSaveService(dataSource);
    }

    function pedido(valor: string, idComplemento = 9_001): AppUserSaveRequest {
        return {
            idUsuario: IDUSUARIO,
            name: 'Morador de Teste',
            phone: '5511999990001',
            mcmList: [{
                idMcm: IDMCM,
                complements: [{
                    idComplemento,
                    idEndereco: 500,
                    idTipoComplemento: 1,
                    value: valor,
                }],
            }],
        };
    }

    const padraoDeTexto = [
        { IDTIPOCOMPLEMENTO: 1, VLCOMPLEMENTO: 'Torre A', SOMENTENUMERO: 0 },
        { IDTIPOCOMPLEMENTO: 1, VLCOMPLEMENTO: 'Torre B', SOMENTENUMERO: 0 },
    ];

    const padraoNumerico = [{ IDTIPOCOMPLEMENTO: 1, VLCOMPLEMENTO: '', SOMENTENUMERO: 1 }];

    it('devolve a chave que ja estava gravada, sem sortear outra', async () => {
        const resultado = await comPadrao(padraoDeTexto).save(pedido('Torre A'));

        expect(resultado).toEqual({ guid: GUID });
    });

    it('recusa telefone curto demais', async () => {
        const request = { ...pedido('Torre A'), phone: '11999' };

        await expect(comPadrao(padraoDeTexto).save(request))
            .rejects.toThrow(AppUserSaveRefusedError);
    });

    it('recusa usuario que nao existe', async () => {
        const dataSource = {
            query: jest.fn(async () => []),
        } as unknown as DataSource;

        await expect(new AppBffUserSaveService(dataSource).save(pedido('Torre A')))
            .rejects.toThrow(AppUserSaveRefusedError);
    });

    it('recusa valor fora da lista do modulocker', async () => {
        await expect(comPadrao(padraoDeTexto).save(pedido('Torre Z')))
            .rejects.toThrow(AppUserSaveRefusedError);
    });

    it('aceita numero em tipo somente numerico', async () => {
        await expect(comPadrao(padraoNumerico).save(pedido('101'))).resolves.toEqual({ guid: GUID });
    });

    /** `StrToIntDef(valor, 0) = 0` no Delphi: passa, e o valor gravado e `'0'`. */
    it('letra em tipo somente numerico passa e e gravada como 0, como no Delphi', async () => {
        await expect(comPadrao(padraoNumerico).save(pedido('apto', 9_001))).resolves.toEqual({ guid: GUID });

        const escrita = executadas.find((q) => q.sql.includes('UPDATE MLCOMPLEMENTO'));

        expect(escrita.parameters[0]).toBe('0');
    });

    /** "Usuario antigo, cadastrado antes da definicao de complemento padrao" (Delphi). */
    it('valor vazio passa, como no Delphi', async () => {
        await expect(comPadrao(padraoDeTexto).save(pedido(''))).resolves.toEqual({ guid: GUID });
    });

    it('valor fora da lista passa quando o padrao daquele tipo tem valor vazio', async () => {
        const comVazio = [...padraoDeTexto, { IDTIPOCOMPLEMENTO: 1, VLCOMPLEMENTO: '', SOMENTENUMERO: 0 }];

        await expect(comPadrao(comVazio).save(pedido('Torre Z'))).resolves.toEqual({ guid: GUID });
    });

    /** Tipo fora do padrão não tem contra o que conferir, e passa — como no Delphi. */
    it('aceita tipo que nao aparece no padrao do modulocker', async () => {
        await expect(comPadrao([{ IDTIPOCOMPLEMENTO: 9, VLCOMPLEMENTO: 'Bloco 1', SOMENTENUMERO: 0 }])
            .save(pedido('qualquer coisa'))).resolves.toEqual({ guid: GUID });
    });

    it('marca o app como instalado ao gravar, sem tirar o bloqueado do 3', async () => {
        await comPadrao(padraoDeTexto).save(pedido('Torre A'));

        const update = executadas.find((q) => q.sql.includes('UPDATE MLUSUARIO'));

        expect(update.sql).toContain('IDSTAPP = CASE WHEN IDSTAPP = 3 THEN 3 ELSE 2 END');
    });

    it('atualiza o complemento existente pelo IDCOMPLEMENTO', async () => {
        await comPadrao(padraoDeTexto).save(pedido('Torre A', 9_001));

        const escrita = executadas.find((q) => q.sql.includes('UPDATE MLCOMPLEMENTO'));

        expect(escrita).toBeDefined();
        expect(escrita.parameters).toEqual(['Torre A', IDUSUARIO, 9_001]);
    });

    it('avisa o modulocker enfileirando a tarefa depois de gravar', async () => {
        await comPadrao(padraoDeTexto).save(pedido('Torre A'));

        const aviso = executadas.find((q) => q.sql.includes('MLTASKTRAY'));

        expect(aviso).toBeDefined();
        /** `TPTASK = 1` e `tcNotifUser`; `STTASK = 0` e o que o consumidor procura. */
        expect(aviso.parameters[0]).toBe(1);
        expect(aviso.parameters[1]).toBe(0);
        expect(aviso.parameters[2]).toBe(IDUSUARIO);
    });

    it('so avisa depois de gravar usuario e complementos', async () => {
        await comPadrao(padraoDeTexto).save(pedido('Torre A'));

        const ordem = executadas.map((q) => q.sql);

        expect(ordem.findIndex((sql) => sql.includes('MLTASKTRAY')))
            .toBeGreaterThan(ordem.findIndex((sql) => sql.includes('UPDATE MLCOMPLEMENTO')));
    });

    /** Corpo recusado nao chega a gravar, entao nao ha o que avisar. */
    it('nao avisa quando o corpo e recusado', async () => {
        await expect(comPadrao(padraoDeTexto).save(pedido('Torre Z'))).rejects.toThrow();

        expect(executadas.some((q) => q.sql.includes('MLTASKTRAY'))).toBe(false);
    });

    /**
     * O morador já está gravado e a chave já foi devolvida ao app. Derrubar a
     * chamada por causa do aviso faria o app repetir o `PUT` inteiro.
     */
    it('nao desfaz o cadastro quando o aviso falha', async () => {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[] = []) => {
                executadas.push({ sql, parameters });

                if (sql.includes('MLTASKTRAY')) throw new Error('fila indisponivel');
                if (sql.includes('SELECT GUID')) return [{ GUID }];
                if (sql.includes('MLMCM_COMPLEMENTOPADRAO')) return padraoDeTexto;

                return [];
            }),
        } as unknown as DataSource;

        await expect(new AppBffUserSaveService(dataSource).save(pedido('Torre A')))
            .resolves.toEqual({ guid: GUID });
    });

    it('insere quando o complemento ainda nao tem linha', async () => {
        await comPadrao(padraoDeTexto).save(pedido('Torre A', 0));

        const escrita = executadas.find((q) => q.sql.includes('MLCOMPLEMENTO'));

        expect(escrita.sql).toContain('INSERT INTO MLCOMPLEMENTO');
    });

    /**
     * O ews044 manda o mesmo corpo para as duas plataformas, e um item do
     * `MCMLIST` pode ser da nova.
     *
     * **O escalar vale para os dois lados** — nome, telefone e aparelho sao da
     * pessoa, e nao do condominio. O complemento nao: o `IDCOMPLEMENTO` do corpo
     * e da numeracao de quem o emitiu, e reescrever por ele aqui trocaria o
     * complemento de outro morador do legado.
     */
    describe('o modulocker que nao e do legado', () => {
        const IDMCM_DA_NOVA = 5_121;

        function pedidoMisto(): AppUserSaveRequest {
            return {
                ...pedido('Torre A'),
                mcmList: [
                    ...pedido('Torre A').mcmList,
                    {
                        idMcm: IDMCM_DA_NOVA,
                        complements: [{
                            idComplemento: 9_001,
                            idEndereco: 777,
                            idTipoComplemento: 1,
                            value: '101',
                        }],
                    },
                ],
            };
        }

        const complementosEscritos = () =>
            executadas.filter((e) => /(UPDATE|INSERT INTO) MLCOMPLEMENTO/.test(e.sql));

        it('grava o complemento do legado e ignora o da outra plataforma', async () => {
            await expect(comPadrao(padraoDeTexto).save(pedidoMisto()))
                .resolves.toEqual({ guid: GUID });

            expect(complementosEscritos()).toHaveLength(1);
            expect(complementosEscritos()[0].parameters).toContain('Torre A');
        });

        /** O escalar e da pessoa: segue gravado mesmo sem modulocker daqui. */
        it('grava o escalar quando nenhum modulocker e do legado', async () => {
            const request: AppUserSaveRequest = {
                ...pedido('Torre A'),
                mcmList: [{
                    idMcm: IDMCM_DA_NOVA,
                    complements: [{
                        idComplemento: 9_001,
                        idEndereco: 777,
                        idTipoComplemento: 1,
                        value: '101',
                    }],
                }],
            };

            await expect(comPadrao(padraoDeTexto).save(request))
                .resolves.toEqual({ guid: GUID });

            expect(executadas.some((e) => e.sql.includes('UPDATE MLUSUARIO'))).toBe(true);
            expect(complementosEscritos()).toHaveLength(0);
        });

        /** O padrao do outro lado nao existe aqui: conferir daria recusa injusta. */
        it('nao confere o complemento de fora contra o padrao daqui', async () => {
            const request: AppUserSaveRequest = {
                ...pedido('Torre A'),
                mcmList: [{
                    idMcm: IDMCM_DA_NOVA,
                    complements: [{
                        idComplemento: 9_001,
                        idEndereco: 777,
                        idTipoComplemento: 1,
                        value: 'Torre Z',
                    }],
                }],
            };

            await expect(comPadrao(padraoDeTexto).save(request)).resolves.toEqual({ guid: GUID });
        });
    });

    /**
     * **Excecao ao Delphi, por decisao do usuario.** O morador aprovado que
     * troca de unidade volta a aguardar o sindico naquele modulocker — a
     * aprovacao foi dada para a unidade antiga.
     *
     * So e troca o complemento existente cujo valor gravado nao era vazio e
     * mudou. Vazio e o primeiro preenchimento depois da ativacao; afrouxar isso
     * devolveria a aprovacao todo cadastro recem aprovado. Com aprovacao
     * automatica nao ha sindico a esperar, e o morador ficaria preso em `4`.
     */
    describe('a troca de unidade volta o vinculo a aprovacao', () => {
        const voltasAAprovacao = () =>
            executadas.filter((e) => e.sql.includes('UPDATE GU SET GU.STUSUARIO'));

        const gravadoTorreA: Gravados = {
            [IDMCM]: [{ IDCOMPLEMENTO: 9_001, VLCOMPLEMENTO: 'Torre A' }],
        };

        it('volta a 4 o vinculo daquele modulocker quando o valor muda', async () => {
            await comPadrao(padraoDeTexto, gravadoTorreA).save(pedido('Torre B'));

            expect(voltasAAprovacao()).toHaveLength(1);
            expect(voltasAAprovacao()[0].parameters).toEqual([IDMCM, IDUSUARIO, 4]);
        });

        it('volta a aprovacao antes de avisar o modulocker', async () => {
            await comPadrao(padraoDeTexto, gravadoTorreA).save(pedido('Torre B'));

            const ordem = executadas.map((q) => q.sql);

            expect(ordem.findIndex((sql) => sql.includes('MLTASKTRAY')))
                .toBeGreaterThan(ordem.findIndex((sql) => sql.includes('UPDATE GU SET GU.STUSUARIO')));
        });

        it('nao mexe no vinculo quando o valor e o mesmo', async () => {
            await comPadrao(padraoDeTexto, {
                [IDMCM]: [{ IDCOMPLEMENTO: 9_001, VLCOMPLEMENTO: ' Torre A ' }],
            }).save(pedido('Torre A'));

            expect(voltasAAprovacao()).toHaveLength(0);
        });

        it('nao mexe no vinculo no primeiro preenchimento', async () => {
            await comPadrao(padraoDeTexto, {
                [IDMCM]: [{ IDCOMPLEMENTO: 9_001, VLCOMPLEMENTO: '' }],
            }).save(pedido('Torre B'));

            expect(voltasAAprovacao()).toHaveLength(0);
        });

        it('nao mexe no vinculo quando o complemento e inserido', async () => {
            await comPadrao(padraoDeTexto, gravadoTorreA).save(pedido('Torre B', 0));

            expect(voltasAAprovacao()).toHaveLength(0);
        });

        it('nao mexe no vinculo quando o modulocker aprova sozinho', async () => {
            await comPadrao(padraoDeTexto, gravadoTorreA, 1).save(pedido('Torre B'));

            expect(voltasAAprovacao()).toHaveLength(0);
        });

        it('nao mexe nos outros modulockers do morador', async () => {
            const request: AppUserSaveRequest = {
                ...pedido('Torre B'),
                mcmList: [
                    ...pedido('Torre B').mcmList,
                    {
                        idMcm: OUTRO_IDMCM,
                        complements: [{
                            idComplemento: 9_002,
                            idEndereco: 501,
                            idTipoComplemento: 1,
                            value: 'Torre A',
                        }],
                    },
                ],
            };

            await comPadrao(padraoDeTexto, {
                ...gravadoTorreA,
                [OUTRO_IDMCM]: [{ IDCOMPLEMENTO: 9_002, VLCOMPLEMENTO: 'Torre A' }],
            }).save(request);

            expect(voltasAAprovacao()).toHaveLength(1);
            expect(voltasAAprovacao()[0].parameters[0]).toBe(IDMCM);
        });

        /** Bloqueado, removido e ja pendente ficam como estao; o sindico nao aprova a si mesmo. */
        it('so alcanca o vinculo aprovado de quem nao e sindico', async () => {
            await comPadrao(padraoDeTexto, gravadoTorreA).save(pedido('Torre B'));

            expect(voltasAAprovacao()[0].sql).toContain('ISNULL(GU.STUSUARIO, 0) = 0');
            expect(voltasAAprovacao()[0].sql).toContain('ISNULL(GU.FLUSERADM, 0) = 0');
        });
    });
});
