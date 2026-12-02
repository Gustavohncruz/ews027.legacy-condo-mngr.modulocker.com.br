import { DataSource } from 'typeorm';
import { seed } from './ews027-mssql-harness';
import { MCM_A_ID, MCM_B_ID, seedCondoAdminUsers } from './condo-admin-user.fixture';

/**
 * O cadastro legado para os testes da manutenção: os condomínios A e B do
 * `seedCondoAdminUsers`, as tabelas de referência que o ews027 não mapeia em
 * entidade e um segundo armário no modulocker A, com uma porta térmica e a
 * controladora em TAG 255.
 *
 * O modulocker B fica sem endereço, que é o caso que a pesquisa do MCMManut
 * escondia.
 */
export async function seedRegistry(dataSource: DataSource): Promise<void> {

    await seedCondoAdminUsers(dataSource);

    // As tabelas de referência que o ews027 não mapeia em entidade, com as
    // colunas da base do Delphi.
    await dataSource.query(`
        IF OBJECT_ID('MLSTMCM') IS NULL CREATE TABLE MLSTMCM ( IDSTMCM INT PRIMARY KEY, NOME VARCHAR(50) );
        IF OBJECT_ID('MLPARCEIRO') IS NULL CREATE TABLE MLPARCEIRO ( IDPARCEIRO INT PRIMARY KEY, DESCR VARCHAR(50) );
        IF OBJECT_ID('MLMODALIDADE') IS NULL CREATE TABLE MLMODALIDADE ( IDMODALIDADE INT PRIMARY KEY, DESCR VARCHAR(50) );
        IF OBJECT_ID('MLTIPOCONTRATO') IS NULL CREATE TABLE MLTIPOCONTRATO ( IDTIPOCONTRATO INT PRIMARY KEY, DESCR VARCHAR(50) );
        IF OBJECT_ID('MLTIPOPORTARIA') IS NULL CREATE TABLE MLTIPOPORTARIA ( IDTIPOPORTARIA INT PRIMARY KEY, DESCR VARCHAR(50) );
        IF OBJECT_ID('MLMODELOMCM') IS NULL CREATE TABLE MLMODELOMCM ( IDMODELOMCM INT PRIMARY KEY, DSMODELOMCM VARCHAR(50), QTDBOX INT );
        IF OBJECT_ID('MLPARAMETRO') IS NULL CREATE TABLE MLPARAMETRO ( IDPARAMETRO INT PRIMARY KEY, DSPARAMETRO VARCHAR(50), VALOR FLOAT );
        IF OBJECT_ID('MLSTPROTOBUFFER') IS NULL CREATE TABLE MLSTPROTOBUFFER ( IDSTPROTOBUFFER INT PRIMARY KEY, NOME VARCHAR(50) );
    `);

    // Na base, `UUIDMCM` nasce de `newid()`; a entidade o mapeia sem padrão.
    await dataSource.query(`
        IF NOT EXISTS ( SELECT 1 FROM sys.default_constraints
                        WHERE parent_object_id = OBJECT_ID('MLMCM') AND COL_NAME(parent_object_id, parent_column_id) = 'UUIDMCM' )
            ALTER TABLE MLMCM ADD DEFAULT ( LOWER(CONVERT(VARCHAR(36), NEWID())) ) FOR UUIDMCM
    `);

    for (const column of ['IDPARCEIRO', 'IDMODALIDADE', 'IDTIPOCONTRATO', 'IDTIPOPORTARIA', 'IDMODELOMCM', 'IDTIPOREDE'])
        await dataSource.query(`
            IF COL_LENGTH('MLMCM', '${column}') IS NULL ALTER TABLE MLMCM ADD ${column} INT NULL
        `);

    await dataSource.query(`
        INSERT INTO MLSTMCM VALUES ( 0, 'ATIVO' ), ( 1, 'INATIVO' ), ( 2, 'EXCLUIDO' );
        INSERT INTO MLPARCEIRO VALUES ( 1, 'SEM PARCERIA' );
        INSERT INTO MLMODALIDADE VALUES ( 1, 'RESIDENCIAL' );
        INSERT INTO MLTIPOCONTRATO VALUES ( 1, 'CONTRATO' );
        INSERT INTO MLTIPOPORTARIA VALUES ( 1, 'PRESENCIAL' );
        INSERT INTO MLPARAMETRO VALUES ( 1, 'NORMAL', NULL ), ( 2, 'TERMICO', NULL ), ( 8, 'CADEIRANTE', NULL );
        INSERT INTO MLSTPROTOBUFFER VALUES ( 0, 'JSON' ), ( 1, 'PROTOBUFFER' );
    `);

    await seed(dataSource, async (insert) => {
        await insert('MLUF', { IDUF: 71, UF: 'SP', DSUF: 'SAO PAULO' });
        await insert('MLCIDADE', { IDCIDADE: 7101, DSCIDADE: 'SAO PAULO', IDUF: 71, IDFUSOHORARIO: 1 });
        await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 71, DESCRICAO: 'P', ALTURA: 15, LARGURA: 45, PROFUNDIDADE: 45 });
        await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 75, DESCRICAO: 'C', ALTURA: 45, LARGURA: 15, PROFUNDIDADE: 15 });
        await insert('MLTEMPLATEBOX', { IDTEMPLATEBOX: 71, DSTEMPLATEBOX: 'MOD-TESTE' });
        await insert('MLTEMPLATEBOXDETAIL', { IDTEMPLATEBOXDETAIL: 7101, IDTEMPLATEBOX: 71, IDTAMANHOBOX: 71, ORDEM: 1, LINHA: 1, COLUNA: 1, CHANNEL: 0, SLOT_INIC: 1, SLOT_FIM: 2 });
        await insert('MLTEMPLATEBOXDETAIL', { IDTEMPLATEBOXDETAIL: 7102, IDTEMPLATEBOX: 71, IDTAMANHOBOX: 75, ORDEM: 2, LINHA: 2, COLUNA: 1, CHANNEL: 255, SLOT_INIC: 3, SLOT_FIM: 5 });
        await insert('MLMODULE', { IDMODULE: 6101, IDMCM: MCM_A_ID, NRORDER: 2, BRIDGEADDR: 2, DSMODULE: 'MODULO 2', IDTEMPLATEBOX: 71 });
        await insert('MLUNIDADELOGICA', { IDUNIDADELOGICA: 6101, IDMODULE: 6101, IDMODELONEGOCIO: 1, DSUNIDADE: 'PORTARIA A' });
        await insert('MLBOX', { IDBOX: 7201, IDUNIDADELOGICA: 6100, IDTAMANHOBOX: 71, TAG: 1, NUMERO: 1, LINHA: 1, COLUNA: 1, IDPARAMETRO: 8, SITUACAO: 0 });
        await insert('MLBOX', { IDBOX: 7202, IDUNIDADELOGICA: 6101, IDTAMANHOBOX: 71, TAG: 2, NUMERO: 1, LINHA: 1, COLUNA: 1, IDPARAMETRO: 2, SITUACAO: 0 });
        await insert('MLBOX', { IDBOX: 7203, IDUNIDADELOGICA: 6101, IDTAMANHOBOX: 75, TAG: 255, NUMERO: 2, LINHA: 2, COLUNA: 1, IDPARAMETRO: 1, SITUACAO: 0 });
        await insert('MLGRUPOUSUARIOBACKOFFICE', { IDGRUPOUSUARIO: 7301, IDPERMISSAOACESSO: 1, DSGRUPO: 'PORTARIA A', IDUNIDADELOGICA: 6100 });
        await insert('MLPARAMETROOPERACIONAL', { CHAVE: 'ENTREGADOR', IDMCM: MCM_A_ID, VALOR: '3' });
        await insert('MLPARAMETROOPERACIONAL', { CHAVE: 'SIRENMODE', IDMCM: MCM_A_ID, VALOR: '16' });
        await insert('MLPARAMETROOPERACIONAL', { CHAVE: 'REGULARDELIVERYMODE', IDMCM: MCM_A_ID, VALOR: '0' });
        await insert('MLMCMPARAMETER', { IDMCM: MCM_A_ID, CHAVE: 'VIEW QRCODE', VALOR: '1' });
        await insert('MLMCMPARAMETER', { IDMCM: MCM_A_ID, CHAVE: 'BLOCK WHATSAPP', VALOR: '0' });
    });

    await dataSource.query(`
        UPDATE MLENDERECO SET IDCIDADE = 7101 WHERE IDENDERECO = 6100;
        UPDATE MLMCM SET IDPARCEIRO = 1, IDMODALIDADE = 1, IDTIPOCONTRATO = 1, IDTIPOPORTARIA = 1,
                         CAHTAVALIDITYMIN = 1440, IP = '10.0.0.1', PROTOBUFFER = 0, MANAGEMENTNODEJS = 1 WHERE IDMCM = @0;
        UPDATE MLMCM SET IDENDERECO = NULL WHERE IDMCM = @1;
    `, [MCM_A_ID, MCM_B_ID]);
}
