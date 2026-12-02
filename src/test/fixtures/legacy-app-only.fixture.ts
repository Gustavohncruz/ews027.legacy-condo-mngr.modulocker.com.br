import { DataSource } from 'typeorm';
import { seed } from './ews027-mssql-harness';

/**
 * Dado sintético do legado para os testes da T8 (`MLMCM.MANAGEMENTNODEJS`).
 *
 * Independente do cenário de `legacy-condo.fixture.ts` (T1) — dois `MLINSTALL`
 * próprios, cada um com os seus `MLMCM`, para provar que o `UPDATE` dirigido
 * por `MLINSTALL` não vaza para outro install (asserção da task).
 *
 * `MANAGEMENTNODEJS` nasce em `1` no MCM ativo, como em QA — o teste força `0`
 * antes de exercitar a transição (nota da task: 8 dos 9 MCMs de QA já nascem
 * em `1`, e sem forçar `0` o teste passaria sem exercitar nada).
 */

export const INSTALL_APP_ONLY_UUID = '22222222-2222-4222-8222-222222222222';
export const INSTALL_OUTRO_UUID = '33333333-3333-4333-8333-333333333333';

export const INSTALL_APP_ONLY_ID = 101;
export const INSTALL_OUTRO_ID = 102;

export const MCM_APP_ONLY_ATIVO = 'MCM-APPONLY-01';
export const MCM_APP_ONLY_INATIVO = 'MCM-APPONLY-02';
export const MCM_OUTRO_INSTALL = 'MCM-OUTRO-01';

export async function seedAppOnlyCondos(dataSource: DataSource): Promise<void> {
    await seed(dataSource, async (insert) => {

        await insert('MLENDERECO', { IDENDERECO: 900, LOGRADOURO: 'RUA APP ONLY', NUMERO: '1', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 901, LOGRADOURO: 'RUA APP ONLY', NUMERO: '2', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 902, LOGRADOURO: 'RUA OUTRO INSTALL', NUMERO: '1', BAIRRO: 'CENTRO', CEP: '01001000' });

        await insert('MLINSTALL', {
            IDINSTALL: INSTALL_APP_ONLY_ID, IDSITE: 'SITE-APPONLY', UUIDINSTALL: INSTALL_APP_ONLY_UUID,
            DSINSTALL: 'CONDOMINIO APP ONLY', IDINTEGRADOR: 1, IDOWNER: null,
        });
        await insert('MLINSTALL', {
            IDINSTALL: INSTALL_OUTRO_ID, IDSITE: 'SITE-OUTRO', UUIDINSTALL: INSTALL_OUTRO_UUID,
            DSINSTALL: 'CONDOMINIO OUTRO INSTALL', IDINTEGRADOR: 1, IDOWNER: null,
        });

        // MCM ativo nasce em 1, como a maioria em QA; o inativo nasce em 0.
        await insert('MLMCM', {
            IDMCM: 101, SNMCM: MCM_APP_ONLY_ATIVO, DSMCM: 'RECEPCAO', STMCM: 1,
            IDINSTALL: INSTALL_APP_ONLY_ID, IDENDERECO: 900,
            UUIDMCM: 'DDDDDDD9-0000-4000-8000-000000000101',
            DHATIVACAO: new Date('2026-01-10T12:00:00Z'),
            CAHTAVALIDITYMIN: 1440, APROVACAOAUTOMATICA: 1, FLBLOCKCADEIRANTE: 0, ENABLEOFFLINEPICKUP: 1,
            ISBROKER_MODULOCKER: 1, TECNOLOGIACOMUNICACAO: 2, VERSAOTABLET: '5.1.0', ETIQUETAMCM: 'ETQ-AO-01',
            MANAGEMENTNODEJS: 1, ISUPGRADED: 0,
        });
        await insert('MLMCM', {
            IDMCM: 102, SNMCM: MCM_APP_ONLY_INATIVO, DSMCM: 'GARAGEM', STMCM: 0,
            IDINSTALL: INSTALL_APP_ONLY_ID, IDENDERECO: 901,
            UUIDMCM: 'DDDDDDD9-0000-4000-8000-000000000102',
            DHATIVACAO: new Date('2026-02-20T08:30:00Z'),
            CAHTAVALIDITYMIN: 720, APROVACAOAUTOMATICA: 0, FLBLOCKCADEIRANTE: 1, ENABLEOFFLINEPICKUP: 0,
            ISBROKER_MODULOCKER: 0, TECNOLOGIACOMUNICACAO: 1, VERSAOTABLET: '4.9.2', ETIQUETAMCM: 'ETQ-AO-02',
            MANAGEMENTNODEJS: 0, ISUPGRADED: 0,
        });

        // MCM de outro install — não pode ser tocado pelo `UPDATE` do install acima.
        await insert('MLMCM', {
            IDMCM: 103, SNMCM: MCM_OUTRO_INSTALL, DSMCM: 'OUTRO INSTALL', STMCM: 1,
            IDINSTALL: INSTALL_OUTRO_ID, IDENDERECO: 902,
            UUIDMCM: 'DDDDDDD9-0000-4000-8000-000000000103',
            DHATIVACAO: new Date('2026-01-15T09:00:00Z'),
            CAHTAVALIDITYMIN: 1440, APROVACAOAUTOMATICA: 1, FLBLOCKCADEIRANTE: 0, ENABLEOFFLINEPICKUP: 1,
            ISBROKER_MODULOCKER: 1, TECNOLOGIACOMUNICACAO: 2, VERSAOTABLET: '5.1.0', ETIQUETAMCM: 'ETQ-OUTRO-01',
            MANAGEMENTNODEJS: 1, ISUPGRADED: 0,
        });
    });
}

/* -------------------------------------------------------------------------- *
 * Rollback em `MLUSUARIO` (ESTADO-2026-08-12 §4.1)
 * -------------------------------------------------------------------------- */

/** IDs dos MCMs semeados por `seedAppOnlyCondos`, para amarrar os usuários */
const MCM_ID_APP_ONLY_ATIVO = 101;
const MCM_ID_APP_ONLY_INATIVO = 102;
const MCM_ID_OUTRO_INSTALL = 103;

/** Vínculo **só** por `MLUSUARIO_MLENDERECO` — MCM ativo do install */
export const USER_POR_ENDERECO_ID = 9001;
/** Vínculo **só** pela cadeia de grupo — MCM inativo do mesmo install */
export const USER_POR_GRUPO_ID = 9002;
/** Mora nos dois installs — o mesmo `MLUSUARIO` é de dois condomínios */
export const USER_DOIS_INSTALLS_ID = 9003;
/** Só do outro install — não pode ser tocado */
export const USER_OUTRO_INSTALL_ID = 9004;
/** Nenhum vínculo com MCM — prova que o escopo não é "todo mundo" */
export const USER_SEM_VINCULO_ID = 9005;

/**
 * Usuários do legado para o rollback da T8.
 *
 * `MLUSUARIO` **não tem `IDINSTALL`**: o vínculo com o armário existe por dois
 * caminhos, e o cenário semeia um usuário com **cada um deles isolado** — sem
 * isso, um `UPDATE` que cobrisse só metade dos caminhos passaria no teste:
 *
 * 1. `MLUSUARIO_MLENDERECO(IDUSUARIO, IDMCM)` — `USER_POR_ENDERECO_ID`;
 * 2. `MLGRUPOUSUARIO_MLUSUARIO` ⨝ `MLGRUPOUSUARIO` ⨝ `MLUNIDADELOGICA` ⨝
 *    `MLMODULE` ⨝ `MLMCM` — `USER_POR_GRUPO_ID`.
 *
 * Todos nascem com `MANAGEMENTNODEJS = 1`, como em QA (616 de 618) — é o estado
 * que a trigger do Delphi deixa depois da ativação, e é dele que o rollback parte.
 *
 * Depende de `seedAppOnlyCondos`, que semeia os `MLINSTALL`/`MLMCM`.
 */
export async function seedAppOnlyUsers(dataSource: DataSource): Promise<void> {
    await seed(dataSource, async (insert) => {

        // Cadeia de grupo do install app-only (MCM inativo) e do outro install.
        await insert('MLMODULE', { IDMODULE: 901, IDMCM: MCM_ID_APP_ONLY_INATIVO, NRORDER: 1, DSMODULE: 'MODULO APPONLY', SNMODULE: 'MOD-AO-01', STMLMODULE: 1 });
        await insert('MLMODULE', { IDMODULE: 902, IDMCM: MCM_ID_OUTRO_INSTALL, NRORDER: 1, DSMODULE: 'MODULO OUTRO', SNMODULE: 'MOD-OU-01', STMLMODULE: 1 });

        await insert('MLUNIDADELOGICA', {
            IDUNIDADELOGICA: 901, IDMODULE: 901, IDMODELONEGOCIO: 1, DSUNIDADE: 'GARAGEM',
            STUNIDADELOGICA: 0, UUIDUNIDADELOGICA: 'EEEEEE91-0000-4000-8000-000000000901',
        });
        await insert('MLUNIDADELOGICA', {
            IDUNIDADELOGICA: 902, IDMODULE: 902, IDMODELONEGOCIO: 1, DSUNIDADE: 'OUTRO INSTALL',
            STUNIDADELOGICA: 0, UUIDUNIDADELOGICA: 'EEEEEE92-0000-4000-8000-000000000902',
        });

        await insert('MLGRUPOUSUARIO', { IDGRUPOUSUARIO: 901, IDOWNER: null, DSGRUPOUSUARIO: 'MORADORES APPONLY', IDUNIDADELOGICA: 901 });
        await insert('MLGRUPOUSUARIO', { IDGRUPOUSUARIO: 902, IDOWNER: null, DSGRUPOUSUARIO: 'MORADORES OUTRO', IDUNIDADELOGICA: 902 });

        // Todos marcados: é o estado deixado pela ativação (trigger do Delphi).
        for (const [idUsuario, nome] of [
            [USER_POR_ENDERECO_ID, 'MORADOR POR ENDERECO'],
            [USER_POR_GRUPO_ID, 'MORADOR POR GRUPO'],
            [USER_DOIS_INSTALLS_ID, 'MORADOR DOIS INSTALLS'],
            [USER_OUTRO_INSTALL_ID, 'MORADOR OUTRO INSTALL'],
            [USER_SEM_VINCULO_ID, 'MORADOR SEM VINCULO'],
        ] as [number, string][]) {
            await insert('MLUSUARIO', {
                IDUSUARIO: idUsuario, NMUSUARIO: nome, TELEFONE: `1198888${idUsuario}`,
                UUIDUSUARIO: `AAAAAAA9-0000-4000-8000-00000000${idUsuario}`,
                MANAGEMENTNODEJS: 1, SYNCNODEJS: 0, FLCADEIRANTE: 0, FLRECEIVEINCOMMONBOXES: 0,
            });
        }

        await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: 901, IDUSUARIO: USER_POR_GRUPO_ID, STUSUARIO: 0, FLUSERADM: 0, FLMANAGEMENTAPP: 0 });
        await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: 902, IDUSUARIO: USER_OUTRO_INSTALL_ID, STUSUARIO: 0, FLUSERADM: 0, FLMANAGEMENTAPP: 0 });

        await insert('MLENDERECO', { IDENDERECO: 910, LOGRADOURO: 'RUA MORADOR', NUMERO: '10', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 911, LOGRADOURO: 'RUA MORADOR', NUMERO: '11', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 912, LOGRADOURO: 'RUA MORADOR', NUMERO: '12', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 913, LOGRADOURO: 'RUA MORADOR', NUMERO: '13', BAIRRO: 'CENTRO', CEP: '01001000' });

        await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 910, IDUSUARIO: USER_POR_ENDERECO_ID, IDMCM: MCM_ID_APP_ONLY_ATIVO, UUIDENDERECODUSUARIOMCM: 'BBBBBB91-0000-4000-8000-000000000910' });
        await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 911, IDUSUARIO: USER_DOIS_INSTALLS_ID, IDMCM: MCM_ID_APP_ONLY_ATIVO, UUIDENDERECODUSUARIOMCM: 'BBBBBB92-0000-4000-8000-000000000911' });
        await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 912, IDUSUARIO: USER_DOIS_INSTALLS_ID, IDMCM: MCM_ID_OUTRO_INSTALL, UUIDENDERECODUSUARIOMCM: 'BBBBBB93-0000-4000-8000-000000000912' });
        await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 913, IDUSUARIO: USER_OUTRO_INSTALL_ID, IDMCM: MCM_ID_OUTRO_INSTALL, UUIDENDERECODUSUARIOMCM: 'BBBBBB94-0000-4000-8000-000000000913' });
    });
}
