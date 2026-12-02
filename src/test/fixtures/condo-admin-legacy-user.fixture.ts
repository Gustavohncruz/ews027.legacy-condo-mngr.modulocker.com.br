import { DataSource } from 'typeorm';
import { seed } from './ews027-mssql-harness';
import { TIPO_APTO, seedCondoAdminUsers } from './condo-admin-user.fixture';

/**
 * Dado sintético do legado para o cadastro de moradores pelo `IDINSTALL`.
 *
 * Por cima do dado da gestão de moradores, um condomínio C com dois
 * modulockers e as duas fontes de complemento desencontradas, como na base de
 * dev: a torre tem padrão (NORTE, SUL) no endereço do modulocker 603 sem estar
 * ligada a ele, o apartamento é "somente número" e o bloco, último nível, tem
 * padrão (A, B) mas aceita qualquer valor.
 *
 * Moradores do C: Carla ativa nos dois modulockers, Diego removido do 603 e
 * Fábio numa torre fora do padrão (FIJI).
 */

export const CONDO_C_ID = 63;
export const CONDO_C_UUID = '63636363-0000-4000-8000-000000000003';

export const MCM_C1_ID = 603;
export const MCM_C2_ID = 604;

export const TIPO_TORRE = 63;
export const TIPO_BLOCO = 64;

export const CARLA_ID = 6301;
export const CARLA_PHONE = '5511900006301';
export const DIEGO_ID = 6302;
export const DIEGO_PHONE = '5511900006302';
export const FABIO_ID = 6303;
export const FABIO_PHONE = '5511900006303';

export async function seedCondoAdminLegacyUsers(dataSource: DataSource): Promise<void> {

    await seedCondoAdminUsers(dataSource);

    await dataSource.query(`
        IF COL_LENGTH('MLMCM_COMPLEMENTOPADRAO', 'ORDEM') IS NULL ALTER TABLE MLMCM_COMPLEMENTOPADRAO ADD ORDEM INT NULL
    `);

    await seed(dataSource, async (insert) => {

        await insert('MLENDERECO', { IDENDERECO: 6300, LOGRADOURO: 'RUA C', NUMERO: '30', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 6310, LOGRADOURO: 'RUA C', NUMERO: '30', BAIRRO: 'CENTRO', CEP: '01001000' });

        await insert('MLOWNER', { IDOWNER: 63, RAZAOSOCIAL: 'CONDOMINIO C', CNPJ: '33333333000133' });
        await insert('MLINSTALL', { IDINSTALL: CONDO_C_ID, IDSITE: 'SITE-C', UUIDINSTALL: CONDO_C_UUID, DSINSTALL: 'CONDOMINIO C', IDINTEGRADOR: 1, IDOWNER: 63 });

        await insert('MLMCM', {
            IDMCM: MCM_C1_ID, SNMCM: 'MCM-ADM-C1', DSMCM: 'PORTARIA C1', STMCM: 0, IDINSTALL: CONDO_C_ID, IDENDERECO: 6300,
            UUIDMCM: '73737373-0000-4000-8000-000000000603', APROVACAOAUTOMATICA: 1,
        });
        await insert('MLMCM', {
            IDMCM: MCM_C2_ID, SNMCM: 'MCM-ADM-C2', DSMCM: 'PORTARIA C2', STMCM: 0, IDINSTALL: CONDO_C_ID, IDENDERECO: 6310,
            UUIDMCM: '74747474-0000-4000-8000-000000000604', APROVACAOAUTOMATICA: 1,
        });

        for (const [id, idMcm] of [[6300, MCM_C1_ID], [6310, MCM_C2_ID]]) {
            await insert('MLMODULE', { IDMODULE: id, IDMCM: idMcm });
            await insert('MLUNIDADELOGICA', { IDUNIDADELOGICA: id, IDMODULE: id });
            await insert('MLGRUPOUSUARIO', { IDGRUPOUSUARIO: id, IDOWNER: 63, DSGRUPOUSUARIO: `GRUPO ${id}`, IDUNIDADELOGICA: id });
        }

        await insert('MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: TIPO_TORRE, DSCOMPLEMENTO: 'Torre' });
        await insert('MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: TIPO_BLOCO, DSCOMPLEMENTO: 'Bloco' });

        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: TIPO_BLOCO, IDMCM: MCM_C1_ID, ORDEM: 3 });
        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: TIPO_APTO, IDMCM: MCM_C1_ID, ORDEM: 2 });
        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: TIPO_TORRE, IDMCM: MCM_C2_ID, ORDEM: 1 });
        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: TIPO_APTO, IDMCM: MCM_C2_ID, ORDEM: 2 });

        for (const idEndereco of [6300, 6310]) {
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: TIPO_TORRE, VLCOMPLEMENTO: 'SUL', SOMENTENUMERO: 0, ORDEM: 1 });
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: TIPO_TORRE, VLCOMPLEMENTO: 'NORTE', SOMENTENUMERO: 0, ORDEM: 1 });
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: TIPO_APTO, VLCOMPLEMENTO: '', SOMENTENUMERO: 1, ORDEM: 2 });
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: TIPO_BLOCO, VLCOMPLEMENTO: 'A', SOMENTENUMERO: 0, ORDEM: 3 });
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: TIPO_BLOCO, VLCOMPLEMENTO: 'B', SOMENTENUMERO: 0, ORDEM: 3 });
        }

        const resident = async (
            idUsuario: number, name: string, phone: string,
            links: Array<{ group: number; idMcm: number; idEndereco: number; state: number }>,
            torre: string, apto: string,
        ) => {
            await insert('MLUSUARIO', { IDUSUARIO: idUsuario, NMUSUARIO: name, TELEFONE: phone, STUSUARIO: 0 });

            for (const link of links) {
                await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: link.group, IDUSUARIO: idUsuario, FLUSERADM: 0, STUSUARIO: link.state });
                await insert('MLENDERECO', { IDENDERECO: link.idEndereco, LOGRADOURO: 'RUA C', NUMERO: '30', BAIRRO: 'CENTRO', CEP: '01001000' });
                await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: link.idEndereco, IDUSUARIO: idUsuario, IDMCM: link.idMcm });
                await insert('MLCOMPLEMENTO', { IDENDERECO: link.idEndereco, IDTIPOCOMPLEMENTO: TIPO_TORRE, VLCOMPLEMENTO: torre });
                await insert('MLCOMPLEMENTO', { IDENDERECO: link.idEndereco, IDTIPOCOMPLEMENTO: TIPO_APTO, VLCOMPLEMENTO: apto });
            }
        };

        await resident(CARLA_ID, 'CARLA DIAS', CARLA_PHONE, [
            { group: 6300, idMcm: MCM_C1_ID, idEndereco: 6321, state: 0 },
            { group: 6310, idMcm: MCM_C2_ID, idEndereco: 6322, state: 0 },
        ], 'NORTE', '10');

        await resident(DIEGO_ID, 'DIEGO REIS', DIEGO_PHONE, [
            { group: 6300, idMcm: MCM_C1_ID, idEndereco: 6331, state: 2 },
        ], 'SUL', '20');

        await resident(FABIO_ID, 'FABIO NUNES', FABIO_PHONE, [
            { group: 6300, idMcm: MCM_C1_ID, idEndereco: 6341, state: 0 },
        ], 'FIJI', '30');
    });
}
