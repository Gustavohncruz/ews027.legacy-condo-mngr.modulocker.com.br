import { DataSource } from 'typeorm';
import { seed } from './ews027-mssql-harness';

/**
 * Dado sintético do legado para a gestão de moradores.
 *
 * Dois condomínios, um modulocker em cada, cada um com um síndico
 * (`FLUSERADM = 1`) — sem síndico o convite é recusado, como no Delphi. A
 * moradora do condomínio A já tem app ativado (`TOKEN`), endereço e dois
 * complementos; o morador do condomínio B existe para provar que o escopo não
 * vaza.
 */

export const CONDO_A_UUID = '61616161-0000-4000-8000-000000000001';
export const CONDO_B_UUID = '62626262-0000-4000-8000-000000000002';

export const MCM_A_ID = 601;
export const MCM_B_ID = 602;
export const MCM_A_UUID = '71717171-0000-4000-8000-000000000601';
export const MCM_B_UUID = '72727272-0000-4000-8000-000000000602';

export const RESIDENT_A_ID = 6001;
export const RESIDENT_A_UUID = '81818181-0000-4000-8000-000000006001';
export const RESIDENT_A_APTO_UUID = '91919191-0000-4000-8000-000000000001';

export const RESIDENT_B_ID = 6002;
export const RESIDENT_B_UUID = '82828282-0000-4000-8000-000000006002';
export const RESIDENT_B_APTO_UUID = '92929292-0000-4000-8000-000000000002';

export const TIPO_APTO = 61;

/**
 * As tabelas da fila que o ews027 não mapeia em entidade, com as colunas da
 * base em uso — `MLMCMACTIONACK` com uma linha por comando, casada pelo `TID`.
 */
export async function createDispatchTables(dataSource: DataSource): Promise<void> {

    await dataSource.query(`
        IF OBJECT_ID('MLQUEUECMD') IS NULL
        CREATE TABLE MLQUEUECMD (
            IDQUEUECMD INT IDENTITY(1,1) PRIMARY KEY, DTCMD DATETIME NULL, STCMD INT NULL, ATTEMPTS INT NULL,
            PRIORITY INT NULL, DTBEGINSEND DATETIME NULL, DTENDSEND DATETIME NULL, CDRESPONSE INT NULL,
            MSGRESPONSE VARCHAR(MAX) NULL, URL VARCHAR(500) NULL, BODY VARCHAR(MAX) NULL, HEADER VARCHAR(500) NULL,
            HOST VARCHAR(500) NULL, DTNEXTSEND DATETIME NULL, SNMCM VARCHAR(50) NULL, IDMCM INT NULL,
            IDTRANSACAO INT NULL, IDUSUARIO INT NULL
        )
    `);

    await dataSource.query(`
        IF OBJECT_ID('MLQUEUECMDTASKTRAY') IS NULL
        CREATE TABLE MLQUEUECMDTASKTRAY ( IDTASKTRAY INT NOT NULL, IDQUEUECMD INT NOT NULL )
    `);

    await dataSource.query(`
        IF OBJECT_ID('MLMCMACTIONACK') IS NULL
        CREATE TABLE MLMCMACTIONACK (
            IDMCMACTIONACK INT IDENTITY(1,1) PRIMARY KEY, IDMCM INT NOT NULL, DTSYN DATETIME NULL,
            DTACK DATETIME NULL, STMCMACTIONACK INT NULL, TID INT NULL, REQUESTBODY VARCHAR(MAX) NULL,
            STRESULT INT NULL, ID INT NULL
        )
    `);
}

/**
 * Colunas do Delphi que as entidades do ews027 não mapeiam e que a gestão de
 * moradores grava, com o tipo da base em uso. O schema do harness nasce das
 * entidades; sem elas a escrita falharia aqui e passaria na base real.
 */
const UNMAPPED_COLUMNS: Array<[string, string, string]> = [
    ['MLUSUARIO', 'CPF', 'VARCHAR(14)'],
    ['MLUSUARIO', 'EMAIL', 'VARCHAR(100)'],
    ['MLUSUARIO', 'TOKEN', 'VARCHAR(300)'],
    ['MLUSUARIO', 'OBS', 'VARCHAR(300)'],
    ['MLUSUARIO', 'DTUPDATE', 'DATETIME'],
    ['MLUSUARIO', 'FLCADEIRANTE', 'INT'],
    ['MLUSUARIO', 'NICKNAME', 'VARCHAR(50)'],
    ['MLUSUARIO', 'ADDTOKEN', 'VARCHAR(100)'],
    ['MLUSUARIO', 'DTTOKEN', 'DATETIME'],
    ['MLUSUARIO', 'FLRECEIVEINCOMMONBOXES', 'INT'],
    ['MLUSUARIO', 'IDPARENTMCM', 'INT'],
    ['MLUSUARIO', 'IDSTAPP', 'INT'],
    ['MLUSUARIO', 'TOKENEMERGENCIAL', 'VARCHAR(30)'],
    ['MLUSUARIO', 'IDREST', 'INT'],
    ['MLUSUARIO', 'IDUSUARIOREST', 'INT'],
    ['MLGRUPOUSUARIO_MLUSUARIO', 'DHDELETE', 'DATETIME'],
    ['MLGRUPOUSUARIO_MLUSUARIO', 'IDREST', 'INT'],
    ['MLGRUPOUSUARIO_MLUSUARIO', 'IDUSUARIOREST', 'INT'],
    ['MLCOMPLEMENTO', 'IDREST', 'INT'],
    ['MLCOMPLEMENTO', 'IDUSUARIOREST', 'INT'],
    ['MLTASKTRAY', 'IDUSUARIO', 'INT'],
    ['MLTASKTRAY', 'IDMCM', 'INT'],
    ['MLTASKTRAY', 'DTTASK', 'DATETIME'],
    ['MLTASKTRAY', 'OBS', 'VARCHAR(100)'],
    ['MLMCM', 'APROVACAOAUTOMATICA', 'INT'],
];

async function addUnmappedColumns(dataSource: DataSource): Promise<void> {

    for (const [table, column, type] of UNMAPPED_COLUMNS)
        await dataSource.query(`
            IF COL_LENGTH('${table}', '${column}') IS NULL ALTER TABLE ${table} ADD ${column} ${type} NULL
        `);
}

export async function seedCondoAdminUsers(dataSource: DataSource): Promise<void> {

    await addUnmappedColumns(dataSource);
    await createDispatchTables(dataSource);

    await seed(dataSource, async (insert) => {

        await insert('MLENDERECO', { IDENDERECO: 6100, LOGRADOURO: 'RUA A', NUMERO: '10', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 6200, LOGRADOURO: 'RUA B', NUMERO: '20', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 6101, LOGRADOURO: 'RUA A', NUMERO: '10', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 6201, LOGRADOURO: 'RUA B', NUMERO: '20', BAIRRO: 'CENTRO', CEP: '01001000' });

        await insert('MLOWNER', { IDOWNER: 61, RAZAOSOCIAL: 'CONDOMINIO A', CNPJ: '11111111000111' });
        await insert('MLOWNER', { IDOWNER: 62, RAZAOSOCIAL: 'CONDOMINIO B', CNPJ: '22222222000122' });

        await insert('MLINSTALL', { IDINSTALL: 61, IDSITE: 'SITE-A', UUIDINSTALL: CONDO_A_UUID, DSINSTALL: 'CONDOMINIO A', IDINTEGRADOR: 1, IDOWNER: 61 });
        await insert('MLINSTALL', { IDINSTALL: 62, IDSITE: 'SITE-B', UUIDINSTALL: CONDO_B_UUID, DSINSTALL: 'CONDOMINIO B', IDINTEGRADOR: 1, IDOWNER: 62 });

        await insert('MLMCM', {
            IDMCM: MCM_A_ID, SNMCM: 'MCM-ADM-A', DSMCM: 'PORTARIA A', STMCM: 0, IDINSTALL: 61, IDENDERECO: 6100,
            UUIDMCM: MCM_A_UUID, APROVACAOAUTOMATICA: 0,
        });
        await insert('MLMCM', {
            IDMCM: MCM_B_ID, SNMCM: 'MCM-ADM-B', DSMCM: 'PORTARIA B', STMCM: 0, IDINSTALL: 62, IDENDERECO: 6200,
            UUIDMCM: MCM_B_UUID, APROVACAOAUTOMATICA: 1,
        });

        await insert('MLMODULE', { IDMODULE: 6100, IDMCM: MCM_A_ID });
        await insert('MLMODULE', { IDMODULE: 6200, IDMCM: MCM_B_ID });
        await insert('MLUNIDADELOGICA', { IDUNIDADELOGICA: 6100, IDMODULE: 6100 });
        await insert('MLUNIDADELOGICA', { IDUNIDADELOGICA: 6200, IDMODULE: 6200 });
        await insert('MLGRUPOUSUARIO', { IDGRUPOUSUARIO: 6100, IDOWNER: 61, DSGRUPOUSUARIO: 'GRUPO A', IDUNIDADELOGICA: 6100 });
        await insert('MLGRUPOUSUARIO', { IDGRUPOUSUARIO: 6200, IDOWNER: 62, DSGRUPOUSUARIO: 'GRUPO B', IDUNIDADELOGICA: 6200 });

        await insert('MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: TIPO_APTO, DSCOMPLEMENTO: 'Apto' });
        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: TIPO_APTO, IDMCM: MCM_A_ID, ORDEM: 1 });
        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: TIPO_APTO, IDMCM: MCM_B_ID, ORDEM: 1 });

        // Síndicos.
        await insert('MLUSUARIO', { IDUSUARIO: 6010, NMUSUARIO: 'SINDICO A', TELEFONE: '5511900000010', TOKEN: 'tk-a', STUSUARIO: 0 });
        await insert('MLUSUARIO', { IDUSUARIO: 6020, NMUSUARIO: 'SINDICO B', TELEFONE: '5511900000020', TOKEN: 'tk-b', STUSUARIO: 0 });
        await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: 6100, IDUSUARIO: 6010, FLUSERADM: 1, STUSUARIO: 0 });
        await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: 6200, IDUSUARIO: 6020, FLUSERADM: 1, STUSUARIO: 0 });

        // Moradores, com endereço e apartamento em cada modulocker.
        await insert('MLUSUARIO', {
            IDUSUARIO: RESIDENT_A_ID, UUIDUSUARIO: RESIDENT_A_UUID, NMUSUARIO: 'ANA SOUZA',
            TELEFONE: '5511900006001', TOKEN: 'tk-ana', STUSUARIO: 0, FLCADEIRANTE: 0,
        });
        await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: 6100, IDUSUARIO: RESIDENT_A_ID, FLUSERADM: 0, STUSUARIO: 0 });
        await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 6101, IDUSUARIO: RESIDENT_A_ID, IDMCM: MCM_A_ID });
        await insert('MLCOMPLEMENTO', { IDENDERECO: 6101, IDTIPOCOMPLEMENTO: TIPO_APTO, VLCOMPLEMENTO: '101', UUIDCOMPLEMENTO: RESIDENT_A_APTO_UUID });

        await insert('MLUSUARIO', {
            IDUSUARIO: RESIDENT_B_ID, UUIDUSUARIO: RESIDENT_B_UUID, NMUSUARIO: 'BRUNO LIMA',
            TELEFONE: '5511900006002', TOKEN: 'tk-bruno', STUSUARIO: 0,
        });
        await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: 6200, IDUSUARIO: RESIDENT_B_ID, FLUSERADM: 0, STUSUARIO: 0 });
        await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 6201, IDUSUARIO: RESIDENT_B_ID, IDMCM: MCM_B_ID });
        await insert('MLCOMPLEMENTO', { IDENDERECO: 6201, IDTIPOCOMPLEMENTO: TIPO_APTO, VLCOMPLEMENTO: '202', UUIDCOMPLEMENTO: RESIDENT_B_APTO_UUID });
    });
}
