import { CondoAdminCondoNotFoundError, CondoAdminCondoService } from 'src/common/services/delphi/condo-admin/condo-admin-condo.service';
import { Ews027Harness, bootstrapEws027Harness, seed } from '../fixtures/ews027-mssql-harness';
import {
    CONDO_A_UUID,
    CONDO_B_UUID,
    MCM_A_ID,
    MCM_A_UUID,
    MCM_B_ID,
    MCM_B_UUID,
    seedCondoAdminUsers,
} from '../fixtures/condo-admin-user.fixture';

/**
 * O cadastro dos condomínios contra **MSSQL real**.
 *
 * O que só o banco prova: que a busca pagina e recorta pelo escopo, que o
 * `UPDATE` montado com as colunas do corpo roda nas quatro tabelas, e que o
 * modulocker sem endereço ganha um.
 */

jest.setTimeout(600_000);

describe('Cadastro dos condomínios do legado (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let service: CondoAdminCondoService;

    const CIDADE_SP = 6101;

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedCondoAdminUsers(harness.dataSource);

        await seed(harness.dataSource, async (insert) => {
            await insert('MLUF', { IDUF: 61, UF: 'SP', DSUF: 'SAO PAULO' });
            await insert('MLCIDADE', { IDCIDADE: CIDADE_SP, DSCIDADE: 'SAO PAULO', IDUF: 61, IDFUSOHORARIO: 1 });
        });

        await harness.dataSource.query(`UPDATE MLENDERECO SET IDCIDADE = @0 WHERE IDENDERECO = 6100`, [CIDADE_SP]);
        await harness.dataSource.query(`UPDATE MLMCM SET IDENDERECO = NULL WHERE IDMCM = @0`, [MCM_B_ID]);

        service = new CondoAdminCondoService(harness.dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    it('a busca do gestor só traz o condomínio dele', async () => {

        const pagina = await service.search({}, [CONDO_A_UUID]);

        expect(pagina.info.total).toBe(1);
        expect(pagina.data).toEqual([expect.objectContaining({
            id: CONDO_A_UUID, site: 'SITE-A', razaoSocial: 'CONDOMINIO A', cnpj: '11111111000111', mcmCount: 1,
        })]);

        const busca = await service.search({ search: 'CONDOMINIO B' }, undefined);
        expect(busca.data.map((condo) => condo.id)).toEqual([CONDO_B_UUID]);
    });

    it('o detalhe traz o modulocker com endereço e cidade', async () => {

        const condo = await service.find(CONDO_A_UUID, [CONDO_A_UUID]);

        expect(condo.modulockers).toEqual([expect.objectContaining({
            id: MCM_A_UUID,
            mlSN: 'MCM-ADM-A',
            address: expect.objectContaining({ street: 'RUA A', zipCode: '01001000', cityId: CIDADE_SP, city: 'SAO PAULO', uf: 'SP' }),
        })]);

        await expect(service.find(CONDO_B_UUID, [CONDO_A_UUID])).rejects.toBeInstanceOf(CondoAdminCondoNotFoundError);
    });

    it('altera o condomínio e o proprietário só no que veio', async () => {

        await service.updateCondo(CONDO_A_UUID, { description: 'CONDOMINIO A NOVO', cnpj: 'OW.UNL.31I/0001-70' }, [CONDO_A_UUID]);

        const [linha] = await harness.dataSource.query(`
            SELECT I.IDSITE, I.DSINSTALL, O.RAZAOSOCIAL, O.CNPJ
            FROM MLINSTALL I JOIN MLOWNER O ON O.IDOWNER = I.IDOWNER WHERE I.IDINSTALL = 61
        `);

        expect(linha).toEqual({ IDSITE: 'SITE-A', DSINSTALL: 'CONDOMINIO A NOVO', RAZAOSOCIAL: 'CONDOMINIO A', CNPJ: 'OWUNL31I000170' });
    });

    it('altera a ficha, as coordenadas e o endereço do modulocker', async () => {

        await service.updateModulocker(CONDO_A_UUID, MCM_A_UUID, {
            description: 'PORTARIA NOVA',
            blockHandicap: true,
            latitude: -23.5505,
            longitude: -46.6333,
            address: { number: '99', zipCode: '04538-133' },
        }, [CONDO_A_UUID]);

        const [linha] = await harness.dataSource.query(`
            SELECT M.DSMCM, M.FLBLOCKCADEIRANTE, M.LAT, M.LON, M.OBS, E.LOGRADOURO, E.NUMERO, E.CEP, E.IDCIDADE
            FROM MLMCM M JOIN MLENDERECO E ON E.IDENDERECO = M.IDENDERECO WHERE M.IDMCM = @0
        `, [MCM_A_ID]);

        expect(linha).toEqual({
            DSMCM: 'PORTARIA NOVA', FLBLOCKCADEIRANTE: 1, LAT: -23.5505, LON: -46.6333, OBS: null,
            LOGRADOURO: 'RUA A', NUMERO: '99', CEP: '04538133', IDCIDADE: CIDADE_SP,
        });
    });

    it('o modulocker sem endereço ganha um novo', async () => {

        await service.updateModulocker(CONDO_B_UUID, MCM_B_UUID, {
            address: { street: 'RUA B', number: '20', zipCode: '01001000', cityId: CIDADE_SP },
        }, undefined);

        const condo = await service.find(CONDO_B_UUID, undefined);

        expect(condo.modulockers[0].address).toEqual({
            street: 'RUA B', number: '20', complement: '', district: '', zipCode: '01001000', cityId: CIDADE_SP, city: 'SAO PAULO', uf: 'SP',
        });
    });
});
