import { UserService } from 'src/common/services/delphi/user/user.service';
import { MlGrupoUsuario_MlUsuario } from 'src/common/models/delphi/MlGrupoUsuario_MlUsuario/MlGrupoUsuario_MlUsuario.entity';
import { MlUsuarioMlEndereco } from 'src/common/models/delphi/MlUsuarioMlEndereco/MlUsuarioMlEndereco.entity';
import { MlComplemento } from 'src/common/models/delphi/MlComplemento/MlComplemento.entity';

/**
 * A atualização do morador no legado, vinda do sincronismo do ews034.
 *
 * ## O que precisa estar travado
 *
 * **Modulocker que o morador ainda não tinha entra pelo update.** Quem já existe
 * no legado e ganha um condomínio na plataforma nova chega por aqui, e não pelo
 * insert — o insert criaria um segundo `MLUSUARIO` para a mesma pessoa. Antes o
 * vínculo ausente virava acesso a propriedade de `null`, e a fila do sincronismo
 * travava em retentativa infinita.
 *
 * **O endereço é por (usuário, modulocker).** É nele que torre e apartamento
 * ficam pendurados; sem ele não há onde gravar o complemento do condomínio novo.
 */
describe('UserService.updateUserCondo — modulocker novo', () => {

    const IDUSUARIO = 1731;
    const IDMCM = 4001;
    const IDGRUPO = 77;
    const IDENDERECO_NOVO = 9001;

    function montar(comVinculo: boolean, comEndereco: boolean) {
        const salvos: any[] = [];
        const queries: { sql: string; parameters: unknown[] }[] = [];

        const manager: any = {
            findOne: jest.fn(async (entity: any, options: any) => {
                const nome = entity?.name;

                if (nome === 'MlUsuario') return { idUsuario: IDUSUARIO, uuidUsuario: 'uuid-da-conta' };
                if (nome === 'MlMcm') return { idMcm: IDMCM, snMcm: 'MCM-0001', condo: { idOwner: 1 } };
                if (nome === 'MlModule') return { idModule: 5, idMcm: IDMCM };
                if (nome === 'MlUnidadeLogica') return { idUnidadeLogica: 9 };
                if (nome === 'MlGrupoUsuario') return { idGrupoUsuario: IDGRUPO };
                if (nome === 'MlGrupoUsuario_MlUsuario') return comVinculo ? { idUsuario: IDUSUARIO, idGrupoUsuario: IDGRUPO, flUserAdm: 0 } : null;
                if (nome === 'MlUsuarioMlEndereco') return comEndereco ? { idEndereco: 4242, idUsuario: IDUSUARIO, idMcm: IDMCM } : null;
                if (nome === 'MlTipoComplemento') return { idTipoComplemento: 36, dsComplemento: 'TORRE' };
                if (nome === 'MlComplemento') return { idComplemento: 1, idTipoComplemento: { idTipoComplemento: 36 } };

                return null;
            }),
            find: jest.fn(async () => []),
            query: jest.fn(async (sql: string, parameters: unknown[] = []) => {
                queries.push({ sql, parameters });

                // o endereco de instalacao que o novo endereco copia
                if (sql.includes('SELECT TOP 1 E.LOGRADOURO'))
                    return [{ LOGRADOURO: 'RUA NATAL', NUMERO: '275', COMPLEMENTO: '', BAIRRO: 'VILA BERTIOGA', CEP: '03186030', IDCIDADE: 1 }];

                // o complemento existente daquele endereco
                if (sql.includes('CO.IDCOMPLEMENTO')) return comEndereco ? [{ IDCOMPLEMENTO: 1 }] : [];

                return [];
            }),
            save: jest.fn(async (entity: any) => {
                salvos.push(entity);
                if (entity?.constructor?.name === 'MlEnderecoModel') return { ...entity, idEndereco: IDENDERECO_NOVO };
                return entity;
            }),
        };

        const queryRunner: any = {
            manager,
            isTransactionActive: false,
            connect: jest.fn(async () => undefined),
            startTransaction: jest.fn(async () => { queryRunner.isTransactionActive = true; }),
            commitTransaction: jest.fn(async () => { queryRunner.isTransactionActive = false; }),
            rollbackTransaction: jest.fn(async () => { queryRunner.isTransactionActive = false; }),
            release: jest.fn(async () => undefined),
        };

        const dataSource: any = { createQueryRunner: jest.fn(() => queryRunner) };

        /** O `dataSource` e o ultimo parametro; os repositorios nao entram aqui. */
        const service = new UserService(
            { } as any, undefined, undefined, undefined, undefined, undefined, undefined, dataSource,
        ) as any;

        return { service, salvos, queries, manager };
    }

    const pedido = {
        uuidUsuario: 'uuid-da-conta',
        nmUsuario: 'JUSTIN BIEBER',
        modulocker: [{
            snMcm: 'MCM-0001',
            complemento: [{ dsComplemento: 'TORRE', vlComplemento: '1' }],
        }],
    } as any;

    it('cria o vinculo com o grupo quando o morador ainda nao tinha aquele modulocker', async () => {
        const { service, salvos } = montar(false, false);

        await service.updateUserCondo(pedido);

        const vinculo = salvos.find((item) => item instanceof MlGrupoUsuario_MlUsuario);

        expect(vinculo).toBeDefined();
        expect(vinculo.idUsuario).toBe(IDUSUARIO);
        expect(vinculo.idGrupoUsuario).toBe(IDGRUPO);
    });

    it('cria o endereco daquele modulocker, copiado do endereco de instalacao', async () => {
        const { service, salvos } = montar(false, false);

        await service.updateUserCondo(pedido);

        const vinculo = salvos.find((item) => item instanceof MlUsuarioMlEndereco);

        expect(vinculo).toBeDefined();
        expect(vinculo.idMcm).toBe(IDMCM);
        expect(vinculo.idEndereco).toBe(IDENDERECO_NOVO);
    });

    it('cria o complemento no endereco novo, em vez de recusar a gravacao', async () => {
        const { service, salvos } = montar(false, false);

        await service.updateUserCondo(pedido);

        const complemento = salvos.find((item) => item instanceof MlComplemento);

        expect(complemento).toBeDefined();
        expect(complemento.vlComplemento).toBe('1');
        expect(complemento.idEndereco.idEndereco).toBe(IDENDERECO_NOVO);
    });

    /** Modulocker que ja era do morador segue como antes: atualiza, nao recria. */
    it('modulocker que o morador ja tinha nao ganha endereco novo', async () => {
        const { service, salvos } = montar(true, true);

        await service.updateUserCondo(pedido);

        expect(salvos.some((item) => item instanceof MlUsuarioMlEndereco)).toBe(false);
    });
});
