import { DataSource } from 'typeorm';
import { SeedInsert, seed } from './ews027-mssql-harness';

/**
 * Dado sintético do legado para os testes do leitor da importação (T1).
 *
 * **Sintético, nunca a base de QA** (PROTOCOLO §5.3): o cenário *replica* os
 * fatos medidos em QA que a proposta declara, em escala mínima.
 *
 * | Fato de QA | Como aparece aqui |
 * |---|---|
 * | 1 dos 11 `MLINSTALL` sem owner (§5.8.2) | `EASYTECH`, `IDOWNER = NULL` |
 * | cadastro incompleto: `MLCOMPLEMENTO` vazio (§1.4) | morador `1002`, complemento `''` |
 * | `UUIDUSUARIO` não é único (§5.7.3) | `1001` e `1002` compartilham o UUID |
 * | trilha não-monotônica `8 → 0 → 5` (§5.6.3) | transação `218881` |
 * | 141 `MLPARAMETROOPERACIONAL` + 10 `MLMCMPARAMETER` (§2.3) | semeadas por MCM |
 * | 1 `MLUNIDADELOGICA` por `MLMODULE` (§2.1) | 3 módulos, 3 unidades lógicas |
 */

export const CONDO_ALFA_UUID = '11111111-1111-4111-8111-111111111111';
export const CONDO_EASYTECH_UUID = 'BA0D25CB-154E-4C83-A55B-EBF86D1D4B41';

export const CONDO_ALFA_ID = 1;
export const CONDO_EASYTECH_ID = 2;

export const OWNER_ALFA_ID = 10;

export const MCM_ALFA_ATIVO = 'MCM-ALFA-01';
export const MCM_ALFA_INATIVO = 'MCM-ALFA-02';

export const UNIT_KIND_BLOCO_UUID = 'AAAAAAA1-0000-4000-8000-000000000001';
export const UNIT_KIND_APTO_UUID = 'AAAAAAA2-0000-4000-8000-000000000002';

/** `UUIDUSUARIO` repetido de propósito — não é único no legado (§5.7.3) */
export const RESIDENT_SHARED_UUID = 'CCCCCCC1-0000-4000-8000-000000000001';

export const RESIDENT_COMPLETO_ID = 1001;
export const RESIDENT_COMPLEMENTO_VAZIO_ID = 1002;
export const RESIDENT_SEM_ENDERECO_ID = 1003;

/** Transação com trilha não-monotônica `8 → 0 → 5` — a 218881 de QA (§5.6.3) */
export const TRANSACAO_TRILHA_NAO_MONOTONICA = 218881;
/** Transação **sem** `MLLOCACAO` — insumo do `DeliveryBoxUnresolved` (§5.4) */
export const TRANSACAO_SEM_LOCACAO = 210185;
export const TRANSACAO_PENDENTE = 218880;
/** Transação de nenhum install — não pode vazar para a página do ALFA */
export const TRANSACAO_FORA_DO_INSTALL = 999001;

/** 141 chaves de `MLPARAMETROOPERACIONAL`, como em QA (§2.3) */
export const OPERATIONAL_KEYS: string[] = [
    ...Array.from({ length: 127 }, (_, index) => `R-${String(index).padStart(3, '0')}-REPORT`),
    'SIRENMODE',
    'SIRENONTIME',
    'SIRENOFFTIME',
    'SIRENREPEAT',
    'SIRENMAXTIME',
    'ENABLETAMPERCOVER',
    'ENABLETAMPERMCM',
    'TAMPERDISABLESMODULOCKER',
    'CONTACTPHONE',
    'ENTREGADOR',
    'REGULARDELIVERYMODE',
    'ENABLEPICKUPBYPWD',
    'PASSWORDLENGTH',
    'TIMETOPICK',
];

/** 10 chaves de `MLMCMPARAMETER`, como em QA (§2.5) */
export const MCM_KEYS: string[] = [
    'VALIDITY OPEN MENU ADMIN',
    'VALIDITY COLLECT',
    'VALIDITY ADD ITEM',
    'VALIDITY DOOR COMPLETE OR CANCEL OPERATION',
    'VALIDITY ADD USER TOKEN',
    'VIEW QRCODE',
    'BLOCK WHATSAPP',
    'NEW APP',
    'CHECK NEW USER APP',
    'BLOCK RENEW TRANSACTION',
];

/** Só o MCM ativo recebe o conjunto completo; o inativo recebe 3 chaves */
export const OPERATIONAL_KEYS_INATIVO = OPERATIONAL_KEYS.slice(0, 3);

/** `MLSTTRANSACAO` — 17 status, idênticos ao `TransactionStatusLegacy` (§5.6.1) */
const TRANSACTION_STATUS_CATALOG: [number, string][] = [
    [0, 'AGUARDANDO_RETIRADA'],
    [1, 'LIBERADA_PARA_RETIRADA'],
    [2, 'RETIRADA_PELO_USUARIO'],
    [3, 'APRESENTADA_APOS_VALIDADE'],
    [4, 'EXPIRADA'],
    [5, 'FINALIZADA'],
    [6, 'CANCELADA'],
    [7, 'AGUARDANDO_RESOLUCAO_PORTA'],
    [8, 'APROVACAO_PENDENTE_BOX_ABERTO'],
    [9, 'CANCELADA'],
    [10, 'CONCLUIDO PELO APP'],
    [11, 'AGUARDANDO ABERTURA DA PORTA'],
    [12, 'CANCELADA PELO BACKOFFICE'],
    [13, 'COLETADA'],
    [14, 'RENOVACAO EM ANDAMENTO'],
    [15, 'CONCLUINDO'],
    [16, 'CANCELANDO'],
];

/** Boxes do cenário: `[idBox, idUnidadeLogica, numero, tag, idTamanhoBox, idParametro]` */
const BOXES: [number, number, number, number, number, number][] = [
    [1, 1, 1, 1, 3, 1],
    [2, 1, 2, 2, 1, 7],
    // HMI do armário Delphi original — `TAG = 65535` e tamanho `C` (§1.6.3)
    [3, 1, 3, 65535, 5, 9],
    [4, 2, 1, 3, 2, 1],
    [5, 2, 2, 4, 4, 8],
    [6, 3, 1, 1, 3, 2],
];

export async function seedLegacyCondos(dataSource: DataSource): Promise<void> {
    await seed(dataSource, async (insert) => {
        await seedCatalogs(insert);
        await seedCondos(insert);
        await seedModulockers(insert);
        await seedResidents(insert);
        await seedSettings(insert);
        await seedTransactions(insert);
    });
}

async function seedCatalogs(insert: SeedInsert): Promise<void> {

    await insert('MLUF', { IDUF: 1, UF: 'SP', DSUF: 'SAO PAULO' });
    await insert('MLCIDADE', { IDCIDADE: 1, DSCIDADE: 'SAO PAULO', CODCIDADE: '3550308', IDFUSOHORARIO: 1, IDUF: 1 });

    await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 1, DESCRICAO: 'P', ALTURA: 15, LARGURA: 45, PROFUNDIDADE: 45, IDMLTIPOBOX: 1 });
    await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 2, DESCRICAO: 'M', ALTURA: 30, LARGURA: 45, PROFUNDIDADE: 45, IDMLTIPOBOX: 1 });
    await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 3, DESCRICAO: 'G', ALTURA: 45, LARGURA: 45, PROFUNDIDADE: 45, IDMLTIPOBOX: 1 });
    await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 4, DESCRICAO: 'GG', ALTURA: 60, LARGURA: 45, PROFUNDIDADE: 45, IDMLTIPOBOX: 1 });
    await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 5, DESCRICAO: 'C', ALTURA: 45, LARGURA: 15, PROFUNDIDADE: 15, IDMLTIPOBOX: 2 });

    await insert('MLTEMPLATEBOX', { IDTEMPLATEBOX: 1, DSTEMPLATEBOX: 'MOD1-116', SKUTEMPLATEBOX: '123A' });

    // §2.1 — catálogo de modelo de negócio de QA, com a lacuna do 4
    await insert('MLOPERACAO', { IDMLOPERACAO: 1, DSOPERACAO: 'ENTREGA CONDOMINIO' });
    await insert('MLOPERACAO', { IDMLOPERACAO: 2, DSOPERACAO: 'LOCACAO PROPRIA' });
    await insert('MLOPERACAO', { IDMLOPERACAO: 3, DSOPERACAO: 'LOCACAO TERCEIROS' });

    await insert('MLSTMODELONEGOCIO', { IDSTMODELONEGOCIO: 0, NOME: 'ATIVO' });
    await insert('MLSTMODELONEGOCIO', { IDSTMODELONEGOCIO: 1, NOME: 'INATIVO' });
    await insert('MLSTMODELONEGOCIO', { IDSTMODELONEGOCIO: 2, NOME: 'EXCLUIDO' });

    await insert('MLMODELONEGOCIO', { IDMODELONEGOCIO: 1, IDMLOPERACAO: 1, DSMODELONEGOCIO: 'CONDOMINIO', BOXEXCLUSIVO: 1, STMODELONEGOCIO: 0 });
    await insert('MLMODELONEGOCIO', { IDMODELONEGOCIO: 2, IDMLOPERACAO: 2, DSMODELONEGOCIO: 'LOCACAO', BOXEXCLUSIVO: 0, STMODELONEGOCIO: 0 });
    await insert('MLMODELONEGOCIO', { IDMODELONEGOCIO: 3, IDMLOPERACAO: 3, DSMODELONEGOCIO: 'TESTE LOCACAO TERCEIROS', BOXEXCLUSIVO: 0, STMODELONEGOCIO: 1 });
    await insert('MLMODELONEGOCIO', { IDMODELONEGOCIO: 5, IDMLOPERACAO: 2, DSMODELONEGOCIO: 'LOCACAO', BOXEXCLUSIVO: 0, STMODELONEGOCIO: 0 });

    for (const [id, nome] of TRANSACTION_STATUS_CATALOG)
        await insert('MLSTTRANSACAO', { IDSTTRANSACAO: id, NOME: nome });
}

async function seedCondos(insert: SeedInsert): Promise<void> {

    await insert('MLENDERECO', {
        IDENDERECO: 100, LOGRADOURO: 'RUA DAS ACACIAS', NUMERO: '500', COMPLEMENTO: 'PORTARIA',
        BAIRRO: 'CENTRO', CEP: '01001000', IDCIDADE: 1,
    });
    await insert('MLENDERECO', { IDENDERECO: 101, LOGRADOURO: 'RUA DAS ACACIAS', NUMERO: '500', BAIRRO: 'CENTRO', CEP: '01001000', IDCIDADE: 1 });
    await insert('MLENDERECO', { IDENDERECO: 102, LOGRADOURO: 'RUA DAS ACACIAS', NUMERO: '502', BAIRRO: 'CENTRO', CEP: '01001000', IDCIDADE: 1 });

    await insert('MLOWNER', { IDOWNER: OWNER_ALFA_ID, RAZAOSOCIAL: 'CONDOMINIO ALFA LTDA', CNPJ: '03434672000101', IDENDERECO: 100 });

    await insert('MLINSTALL', {
        IDINSTALL: CONDO_ALFA_ID, IDSITE: 'SITE-ALFA', UUIDINSTALL: CONDO_ALFA_UUID,
        DSINSTALL: 'CONDOMINIO ALFA', IDINTEGRADOR: 1, IDOWNER: OWNER_ALFA_ID,
    });

    // §5.8.2 — install sem owner: sem CNPJ, sem razão social e sem endereço.
    // Também é o condomínio **sem unidades**, que a listagem tem de mostrar (§1.4).
    await insert('MLINSTALL', {
        IDINSTALL: CONDO_EASYTECH_ID, IDSITE: 'SITE-EASY', UUIDINSTALL: CONDO_EASYTECH_UUID,
        DSINSTALL: 'CONDOMINIO COMERCIAL EASYTECH', IDINTEGRADOR: 1, IDOWNER: null,
    });

    await insert('MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: 1, DSCOMPLEMENTO: 'BLOCO', UUIDTIPOCOMPLEMENTO: UNIT_KIND_BLOCO_UUID });
    await insert('MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: 2, DSCOMPLEMENTO: 'APTO', UUIDTIPOCOMPLEMENTO: UNIT_KIND_APTO_UUID });

    // O UUID que vira `tbl_008_unit_kind.id` é o do vínculo com o owner (§1.3)
    await insert('MLOWNER_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: 1, IDOWNER: OWNER_ALFA_ID, ORDEM: 1, UUIDTIPOCOMPLEMENTO: UNIT_KIND_BLOCO_UUID });
    await insert('MLOWNER_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: 2, IDOWNER: OWNER_ALFA_ID, ORDEM: 2, UUIDTIPOCOMPLEMENTO: UNIT_KIND_APTO_UUID });
}

async function seedModulockers(insert: SeedInsert): Promise<void> {

    await insert('MLMCM', {
        IDMCM: 1, SNMCM: MCM_ALFA_ATIVO, DSMCM: 'RECEPCAO', STMCM: 1,
        IDINSTALL: CONDO_ALFA_ID, IDENDERECO: 101,
        UUIDMCM: 'DDDDDDD1-0000-4000-8000-000000000001',
        DHATIVACAO: new Date('2026-01-10T12:00:00Z'),
        CAHTAVALIDITYMIN: 1440, APROVACAOAUTOMATICA: 1, FLBLOCKCADEIRANTE: 0, ENABLEOFFLINEPICKUP: 1,
        ISBROKER_MODULOCKER: 1, TECNOLOGIACOMUNICACAO: 2, VERSAOTABLET: '5.1.0', ETIQUETAMCM: 'ETQ-01',
        MANAGEMENTNODEJS: 1, ISUPGRADED: 0,
    });

    await insert('MLMCM', {
        IDMCM: 2, SNMCM: MCM_ALFA_INATIVO, DSMCM: 'GARAGEM', STMCM: 0,
        IDINSTALL: CONDO_ALFA_ID, IDENDERECO: 102,
        UUIDMCM: 'DDDDDDD2-0000-4000-8000-000000000002',
        DHATIVACAO: new Date('2026-02-20T08:30:00Z'),
        CAHTAVALIDITYMIN: 720, APROVACAOAUTOMATICA: 0, FLBLOCKCADEIRANTE: 1, ENABLEOFFLINEPICKUP: 0,
        ISBROKER_MODULOCKER: 0, TECNOLOGIACOMUNICACAO: 1, VERSAOTABLET: '4.9.2', ETIQUETAMCM: 'ETQ-02',
        MANAGEMENTNODEJS: 0, ISUPGRADED: 1,
    });

    await insert('MLMODULE', { IDMODULE: 1, IDMCM: 1, NRORDER: 1, DSMODULE: 'MODULO 1', SNMODULE: 'MOD-01', IDTEMPLATEBOX: 1, STMLMODULE: 1 });
    await insert('MLMODULE', { IDMODULE: 2, IDMCM: 1, NRORDER: 2, DSMODULE: 'MODULO 2', SNMODULE: 'MOD-02', IDTEMPLATEBOX: 1, STMLMODULE: 1 });
    await insert('MLMODULE', { IDMODULE: 3, IDMCM: 2, NRORDER: 1, DSMODULE: 'MODULO 3', SNMODULE: 'MOD-03', IDTEMPLATEBOX: 1, STMLMODULE: 1 });

    // 1:1 com MLMODULE (§2.1). A unidade do módulo 3 usa outro modelo de negócio,
    // para o `businessModel` predominante da listagem ter o que desempatar.
    await insert('MLUNIDADELOGICA', {
        IDUNIDADELOGICA: 1, IDMODULE: 1, IDMODELONEGOCIO: 1, DSUNIDADE: 'RECEPCAO',
        STUNIDADELOGICA: 0, UUIDUNIDADELOGICA: 'EEEEEEE1-0000-4000-8000-000000000001',
        DHATIVACAO: new Date('2026-01-10T12:00:00Z'),
    });
    await insert('MLUNIDADELOGICA', {
        IDUNIDADELOGICA: 2, IDMODULE: 2, IDMODELONEGOCIO: 1, DSUNIDADE: 'GARAGEM',
        STUNIDADELOGICA: 0, UUIDUNIDADELOGICA: 'EEEEEEE2-0000-4000-8000-000000000002',
        DHATIVACAO: new Date('2026-01-10T12:05:00Z'),
    });
    await insert('MLUNIDADELOGICA', {
        IDUNIDADELOGICA: 3, IDMODULE: 3, IDMODELONEGOCIO: 2, DSUNIDADE: 'LOCACAO',
        STUNIDADELOGICA: 0, UUIDUNIDADELOGICA: 'EEEEEEE3-0000-4000-8000-000000000003',
        DHATIVACAO: new Date('2026-02-20T08:30:00Z'),
    });

    for (const [idBox, idUnidadeLogica, numero, tag, idTamanhoBox, idParametro] of BOXES) {
        await insert('MLBOX', {
            IDBOX: idBox, IDUNIDADELOGICA: idUnidadeLogica, NUMERO: numero, TAG: tag,
            IDTAMANHOBOX: idTamanhoBox, IDPARAMETRO: idParametro,
            LINHA: numero, COLUNA: 1, SITUACAO: 0, CHANNEL: numero - 1, DRIVERBOX: 1,
        });
    }

    // §1.3 — valores padrão de unidade, por endereço do MCM
    await insert('MLMCM_COMPLEMENTOPADRAO', {
        IDMCM_COMPLEMENTOPADRAO: 1, IDENDERECO: 101, IDTIPOCOMPLEMENTO: 1,
        VLCOMPLEMENTO: 'A', ORDEM: 1, SOMENTENUMERO: 0,
        UUIDMCM_COMPLEMENTOPADRAO: 'FFFFFFF1-0000-4000-8000-000000000001',
    });
    await insert('MLMCM_COMPLEMENTOPADRAO', {
        IDMCM_COMPLEMENTOPADRAO: 2, IDENDERECO: 101, IDTIPOCOMPLEMENTO: 2,
        VLCOMPLEMENTO: '101', ORDEM: 2, SOMENTENUMERO: 1,
        UUIDMCM_COMPLEMENTOPADRAO: 'FFFFFFF2-0000-4000-8000-000000000002',
    });
}

async function seedResidents(insert: SeedInsert): Promise<void> {

    await insert('MLGRUPOUSUARIO', { IDGRUPOUSUARIO: 1, IDOWNER: OWNER_ALFA_ID, DSGRUPOUSUARIO: 'MORADORES', IDUNIDADELOGICA: 1 });

    await insert('MLUSUARIO', {
        IDUSUARIO: RESIDENT_COMPLETO_ID, NMUSUARIO: 'MORADOR COMPLETO', TELEFONE: '11999990001',
        UUIDUSUARIO: RESIDENT_SHARED_UUID, GUID: 'guid-1001', TOKEN: 'fcm-1001',
        APPVERSION: '2.4.0', SYSTEMOP: 'android', FLCADEIRANTE: 0, FLRECEIVEINCOMMONBOXES: 1,
    });
    await insert('MLUSUARIO', {
        // Mesmo `UUIDUSUARIO` do 1001: o UUID não é único no legado (§5.7.3)
        IDUSUARIO: RESIDENT_COMPLEMENTO_VAZIO_ID, NMUSUARIO: 'MORADOR CADASTRO INCOMPLETO', TELEFONE: '11999990002',
        UUIDUSUARIO: RESIDENT_SHARED_UUID, GUID: 'guid-1002', TOKEN: 'fcm-1002',
        APPVERSION: '2.4.0', SYSTEMOP: 'ios', FLCADEIRANTE: 1, FLRECEIVEINCOMMONBOXES: 0,
    });
    await insert('MLUSUARIO', {
        IDUSUARIO: RESIDENT_SEM_ENDERECO_ID, NMUSUARIO: 'MORADOR SEM ENDERECO', TELEFONE: '11999990003',
        UUIDUSUARIO: 'CCCCCCC3-0000-4000-8000-000000000003', GUID: 'guid-1003', TOKEN: 'fcm-1003',
        APPVERSION: '2.3.9', SYSTEMOP: 'android', FLCADEIRANTE: 0, FLRECEIVEINCOMMONBOXES: 0,
    });

    await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: 1, IDUSUARIO: RESIDENT_COMPLETO_ID, STUSUARIO: 0, FLUSERADM: 0, FLMANAGEMENTAPP: 0 });
    await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: 1, IDUSUARIO: RESIDENT_COMPLEMENTO_VAZIO_ID, STUSUARIO: 1, FLUSERADM: 0, FLMANAGEMENTAPP: 0 });
    await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: 1, IDUSUARIO: RESIDENT_SEM_ENDERECO_ID, STUSUARIO: 0, FLUSERADM: 1, FLMANAGEMENTAPP: 0 });

    // Cada morador tem o seu próprio MLENDERECO, um por MCM (§1.3)
    await insert('MLENDERECO', { IDENDERECO: 200, LOGRADOURO: 'RUA DAS ACACIAS', NUMERO: '500', BAIRRO: 'CENTRO', CEP: '01001000', IDCIDADE: 1 });
    await insert('MLENDERECO', { IDENDERECO: 201, LOGRADOURO: 'RUA DAS ACACIAS', NUMERO: '500', BAIRRO: 'CENTRO', CEP: '01001000', IDCIDADE: 1 });

    await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 200, IDUSUARIO: RESIDENT_COMPLETO_ID, IDMCM: 1, UUIDENDERECODUSUARIOMCM: 'BBBBBBB1-0000-4000-8000-000000000001' });
    await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 201, IDUSUARIO: RESIDENT_COMPLEMENTO_VAZIO_ID, IDMCM: 1, UUIDENDERECODUSUARIOMCM: 'BBBBBBB2-0000-4000-8000-000000000002' });

    await insert('MLCOMPLEMENTO', { IDCOMPLEMENTO: 1, IDENDERECO: 200, IDTIPOCOMPLEMENTO: 1, VLCOMPLEMENTO: 'A', ORDEM: 1, UUIDCOMPLEMENTO: '99999991-0000-4000-8000-000000000001' });
    await insert('MLCOMPLEMENTO', { IDCOMPLEMENTO: 2, IDENDERECO: 200, IDTIPOCOMPLEMENTO: 2, VLCOMPLEMENTO: '101', ORDEM: 2, UUIDCOMPLEMENTO: '99999992-0000-4000-8000-000000000002' });
    // **Cadastro incompleto** — é exatamente o que `user.service.ts:485-490` exclui
    // da sincronização normal e a importação **não pode** perder (§1.4).
    await insert('MLCOMPLEMENTO', { IDCOMPLEMENTO: 3, IDENDERECO: 201, IDTIPOCOMPLEMENTO: 1, VLCOMPLEMENTO: '', ORDEM: 1, UUIDCOMPLEMENTO: '99999993-0000-4000-8000-000000000003' });
    await insert('MLCOMPLEMENTO', { IDCOMPLEMENTO: 4, IDENDERECO: 201, IDTIPOCOMPLEMENTO: 2, VLCOMPLEMENTO: '202', ORDEM: 2, UUIDCOMPLEMENTO: '99999994-0000-4000-8000-000000000004' });
}

async function seedSettings(insert: SeedInsert): Promise<void> {

    for (const chave of OPERATIONAL_KEYS)
        await insert('MLPARAMETROOPERACIONAL', { CHAVE: chave, IDMCM: 1, VALOR: `alfa-01:${chave}` });

    for (const chave of OPERATIONAL_KEYS_INATIVO)
        await insert('MLPARAMETROOPERACIONAL', { CHAVE: chave, IDMCM: 2, VALOR: `alfa-02:${chave}` });

    let idMcmParameter = 1;
    for (const idMcm of [1, 2]) {
        for (const chave of MCM_KEYS) {
            await insert('MLMCMPARAMETER', {
                IDMCMPARAMETER: idMcmParameter++, IDMCM: idMcm, CHAVE: chave,
                VALOR: `${idMcm === 1 ? MCM_ALFA_ATIVO : MCM_ALFA_INATIVO}:${chave}`,
            });
        }
    }
}

async function seedTransactions(insert: SeedInsert): Promise<void> {

    await insert('MLTRANSACAO', {
        IDTRANSACAO: TRANSACAO_TRILHA_NAO_MONOTONICA, IDUSUARIODEST: RESIDENT_COMPLETO_ID,
        UUIDTRANSACAO: '77777771-0000-4000-8000-000000000001',
        DHTRANSACAO: new Date('2026-03-01T19:27:30Z'), DHVALIDITY: new Date('2026-03-03T19:27:30Z'),
        STTRANSACAO: 5,
    });
    await insert('MLTRANSACAO', {
        IDTRANSACAO: TRANSACAO_SEM_LOCACAO, IDUSUARIODEST: RESIDENT_COMPLEMENTO_VAZIO_ID,
        UUIDTRANSACAO: '77777772-0000-4000-8000-000000000002',
        DHTRANSACAO: new Date('2026-02-25T10:00:00Z'), DHVALIDITY: new Date('2026-02-27T10:00:00Z'),
        STTRANSACAO: 4,
    });
    await insert('MLTRANSACAO', {
        IDTRANSACAO: TRANSACAO_PENDENTE, IDUSUARIODEST: RESIDENT_COMPLETO_ID,
        UUIDTRANSACAO: '77777773-0000-4000-8000-000000000003',
        DHTRANSACAO: new Date('2026-03-05T08:00:00Z'), DHVALIDITY: new Date('2026-03-07T08:00:00Z'),
        STTRANSACAO: 0,
    });
    // Sem locação e com destinatário que não pertence a install nenhum
    await insert('MLTRANSACAO', {
        IDTRANSACAO: TRANSACAO_FORA_DO_INSTALL, IDUSUARIODEST: 9999,
        UUIDTRANSACAO: '77777774-0000-4000-8000-000000000004',
        DHTRANSACAO: new Date('2026-04-01T08:00:00Z'), DHVALIDITY: new Date('2026-04-03T08:00:00Z'),
        STTRANSACAO: 0,
    });

    // `DHFIM` preenchido: a encomenda saiu do box, e é essa a data do desfecho
    await insert('MLLOCACAO', { IDLOCACAO: 1, IDTRANSACAO: TRANSACAO_TRILHA_NAO_MONOTONICA, IDMCM: 1, IDBOX: 1, DHINICIO: new Date('2026-03-01T19:27:30Z'), DHFIM: new Date('2026-03-01T19:40:08Z') });
    await insert('MLLOCACAO', { IDLOCACAO: 2, IDTRANSACAO: TRANSACAO_PENDENTE, IDMCM: 2, IDBOX: 6, DHINICIO: new Date('2026-03-05T08:00:00Z') });

    /**
     * Trilha não-monotônica da 218881 (§5.6.3), semeada de propósito:
     *
     * - a **ordem física de inserção** é `674948, 674946, 674947`;
     * - o **`DHLOGTRANSACAO`** também está fora de ordem — o log `674947` é o mais
     *   antigo dos três.
     *
     * Só a ordenação por `IDLOGTRANSACAO` produz `8 → 0 → 5`. Ordenar por
     * inserção ou por data daria outra sequência, e é isso que o teste distingue.
     */
    await insert('MLLOGTRANSACAO', { IDLOGTRANSACAO: 674948, IDTRANSACAO: TRANSACAO_TRILHA_NAO_MONOTONICA, IDSTTRANSACAO: 5, DHLOGTRANSACAO: new Date('2026-03-01T19:40:08Z'), OBS: 'finalizada' });
    await insert('MLLOGTRANSACAO', { IDLOGTRANSACAO: 674946, IDTRANSACAO: TRANSACAO_TRILHA_NAO_MONOTONICA, IDSTTRANSACAO: 8, DHLOGTRANSACAO: new Date('2026-03-01T19:27:38Z'), OBS: 'porta aberta' });
    await insert('MLLOGTRANSACAO', { IDLOGTRANSACAO: 674947, IDTRANSACAO: TRANSACAO_TRILHA_NAO_MONOTONICA, IDSTTRANSACAO: 0, DHLOGTRANSACAO: new Date('2026-03-01T19:27:31Z'), OBS: null });

    await insert('MLLOGTRANSACAO', { IDLOGTRANSACAO: 674940, IDTRANSACAO: TRANSACAO_SEM_LOCACAO, IDSTTRANSACAO: 0, DHLOGTRANSACAO: new Date('2026-02-25T10:00:05Z'), OBS: null });
    await insert('MLLOGTRANSACAO', { IDLOGTRANSACAO: 674941, IDTRANSACAO: TRANSACAO_SEM_LOCACAO, IDSTTRANSACAO: 4, DHLOGTRANSACAO: new Date('2026-02-27T10:00:00Z'), OBS: 'expirada' });

    await insert('MLLOGTRANSACAO', { IDLOGTRANSACAO: 674950, IDTRANSACAO: TRANSACAO_PENDENTE, IDSTTRANSACAO: 0, DHLOGTRANSACAO: new Date('2026-03-05T08:00:03Z'), OBS: null });
}
