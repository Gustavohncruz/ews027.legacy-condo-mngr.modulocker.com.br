import { RegistryCatalogService } from 'src/common/services/delphi/condo-admin-registry/registry-catalog.service';
import {
    RegistryModulockerNotFoundError,
    RegistryQueryService,
} from 'src/common/services/delphi/condo-admin-registry/registry-query.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import { CONDO_A_UUID, MCM_A_ID, MCM_A_UUID, MCM_B_ID } from '../fixtures/condo-admin-user.fixture';
import { seedRegistry } from '../fixtures/condo-admin-registry.fixture';

/**
 * A leitura do cadastro legado — catálogos, pesquisa e ficha do modulocker —
 * contra **MSSQL real**.
 *
 * O que só o banco prova: que as junções da ficha casam com o schema do
 * Delphi (owner, endereço, instalação, combos, grupos, armários e portas), e
 * que o modulocker sem endereço não some da pesquisa, como sumia no MCMManut.
 */

jest.setTimeout(600_000);

describe('Cadastro do legado: leitura (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let catalogs: RegistryCatalogService;
    let query: RegistryQueryService;

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedRegistry(harness.dataSource);

        catalogs = new RegistryCatalogService(harness.dataSource);
        query = new RegistryQueryService(harness.dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    it('todos os catálogos respondem contra o schema do Delphi', async () => {

        for (const name of catalogs.names())
            await expect(catalogs.read(name)).resolves.toEqual(expect.any(Array));

        const [template] = (await catalogs.read('templates')).filter((item) => item.id === 71);
        expect(template.boxes).toEqual([
            expect.objectContaining({ order: 1, channel: 0, slotStart: 1, slotEnd: 2, size: { id: 71, name: 'P' } }),
            expect.objectContaining({ order: 2, channel: 255, slotStart: 3, slotEnd: 5, size: { id: 75, name: 'C' } }),
        ]);

        expect(await catalogs.read('box-parameters')).toContainEqual(
            { id: 8, name: 'CADEIRANTE', handicap: true, reserved: false, thermal: false },
        );
    });

    it('a pesquisa traz o modulocker sem endereço, que o MCMManut escondia', async () => {

        const pagina = await query.search({});

        expect(pagina.info.total).toBe(2);
        expect(pagina.data.map((item) => item.legacyId)).toEqual([MCM_B_ID, MCM_A_ID]);
        expect(pagina.data.find((item) => item.legacyId === MCM_A_ID)).toEqual(expect.objectContaining({
            condoDescription: 'CONDOMINIO A',
            protobuffer: { id: 0, name: 'JSON' },
            managementNodejs: true,
        }));
    });

    it('a pesquisa acha pelo número, pela descrição, pela cidade e pelo condomínio', async () => {

        const ids = async (search: string) => (await query.search({ search })).data.map((item) => item.legacyId);

        expect(await ids(String(MCM_A_ID))).toEqual([MCM_A_ID]);
        expect(await ids('PORTARIA B')).toEqual([MCM_B_ID]);
        expect(await ids('SAO PAULO')).toEqual([MCM_A_ID]);
        expect(await ids('CONDOMINIO A')).toEqual([MCM_A_ID]);
    });

    it('a ficha traz o que o form carrega', async () => {

        const ficha: any = await query.find(MCM_A_UUID);

        expect(ficha).toEqual(expect.objectContaining({
            legacyId: MCM_A_ID,
            ip: '10.0.0.1',
            status: { id: 0, name: 'ATIVO' },
            cahtaValidityMinutes: 1440,
            partner: { id: 1, name: 'SEM PARCERIA' },
            conciergeType: { id: 1, name: 'PRESENCIAL' },
            deliverySettings: {
                deliverer: { value: 3, name: 'CORREIOS, IFOOD E NORMAIS' },
                sirenMode: { value: 16, name: 'INTERMITENTE' },
                regularDeliveryMode: { value: 0, name: 'NOME' },
                viewQrCode: true,
            },
        }));
        expect(ficha.condo).toEqual(expect.objectContaining({ id: CONDO_A_UUID, site: 'SITE-A' }));
        expect(ficha.owner).toEqual(expect.objectContaining({ razaoSocial: 'CONDOMINIO A', cnpj: '11111111000111' }));
        expect(ficha.address.city).toEqual({ id: 7101, name: 'SAO PAULO', uf: 'SP' });
        expect(ficha.complementTypes).toEqual([expect.objectContaining({ name: 'Apto', order: 1 })]);
        expect(ficha.userGroup).toEqual({
            legacyId: 6100,
            name: 'GRUPO A',
            backoffice: { legacyId: 7301, name: 'PORTARIA A' },
        });
    });

    it('os armários vêm na ordem, com as portas, as flags e a controladora', async () => {

        const ficha: any = await query.find(MCM_A_UUID);

        expect(ficha.modules.map((module) => module.legacyId)).toEqual([6100, 6101]);
        expect(ficha.modules[0].boxes).toEqual([
            expect.objectContaining({ tag: 1, handicap: true, thermal: false, parameter: { id: 8, name: 'CADEIRANTE' } }),
        ]);
        expect(ficha.modules[1]).toEqual(expect.objectContaining({
            order: 2,
            template: { id: 71, name: 'MOD-TESTE' },
            logicalUnit: expect.objectContaining({ legacyId: 6101, description: 'PORTARIA A' }),
        }));
        expect(ficha.modules[1].boxes.map((box) => [box.tag, box.thermal, box.size.name])).toEqual([
            [2, true, 'P'],
            [255, false, 'C'],
        ]);
    });

    it('modulocker que não existe, ou id malformado, é não encontrado', async () => {

        await expect(query.find('00000000-0000-4000-8000-000000000000')).rejects.toBeInstanceOf(RegistryModulockerNotFoundError);
        await expect(query.find('lixo')).rejects.toBeInstanceOf(RegistryModulockerNotFoundError);
    });
});
