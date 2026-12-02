import { DataSource } from 'typeorm';
import { seed } from './ews027-mssql-harness';

/**
 * Dado sintético do legado para a T21a — a marca d'água de `DTSTTRANSACAO` e os
 * quatro campos da transação que passaram a trafegar no item da página.
 *
 * **Fixture própria, independente de `legacy-condo.fixture.ts` (T1).** O cenário
 * do T1 tem asserções de lista exata (`toEqual([...])` sobre `idTransacao`), e
 * acrescentar transação lá reprovaria testes existentes — o que a regra global
 * proíbe. Aqui é um `MLINSTALL` próprio, com as suas transações, e nada do T1 é
 * tocado.
 *
 * O cenário replica o fato de QA que motiva a task (T21 §6.3 e
 * `T03-RESIDUO-ENCOMENDAS.md` §5.4): **`DTSTTRANSACAO > DHTRANSACAO` em 9.324 de
 * 9.324 linhas**. A transação `ANTIGA_STATUS_RECENTE` é a forma extrema disso —
 * criada há dois anos, com o status mudado ontem. É ela que o `since` (que corta
 * `DHTRANSACAO`) **não** consegue alcançar e que o `sinceStatusChange` alcança.
 */

export const CONDO_R9_UUID = '44444444-4444-4444-8444-444444444444';
export const CONDO_R9_ID = 401;

export const MCM_R9 = 'MCM-R9-01';

export const RESIDENT_R9_ID = 4001;

/**
 * Criada em 2024, com o **status mudado ontem**. O caso que prova a task: um
 * `since` de 2026‑08‑01 não a devolve, um `sinceStatusChange` de 2026‑08‑01 sim.
 */
export const TRANSACAO_ANTIGA_STATUS_RECENTE = 800001;
/** Criada e alterada dentro da janela — os dois recortes a devolvem */
export const TRANSACAO_RECENTE = 800002;
/** Criada e alterada em 2024 — nenhum dos dois recortes a devolve */
export const TRANSACAO_ANTIGA_PARADA = 800003;

/** Valores da `ANTIGA_STATUS_RECENTE`, conferidos um a um no item da página */
export const R9_DTSTTRANSACAO = new Date('2026-08-06T22:15:00Z');
export const R9_DHTRANSACAO = new Date('2024-05-10T09:00:00Z');
export const R9_ENTREGADOR = 7;
export const R9_DELIVERY_MODE = 1;
/** `MLTRANSACAO.OBS` é `varchar(30)` — o texto cabe de propósito */
export const R9_OBS = 'CAIXA GRANDE - PORTARIA';

export async function seedDeliveryWatermark(dataSource: DataSource): Promise<void> {
    await seed(dataSource, async (insert) => {

        await insert('MLSTTRANSACAO', { IDSTTRANSACAO: 0, NOME: 'AGUARDANDO_RETIRADA' });
        await insert('MLSTTRANSACAO', { IDSTTRANSACAO: 5, NOME: 'FINALIZADA' });

        await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 1, DESCRICAO: 'G', ALTURA: 45, LARGURA: 45, PROFUNDIDADE: 45, IDMLTIPOBOX: 1 });
        await insert('MLTEMPLATEBOX', { IDTEMPLATEBOX: 1, DSTEMPLATEBOX: 'MOD1-116', SKUTEMPLATEBOX: '123A' });

        await insert('MLOPERACAO', { IDMLOPERACAO: 1, DSOPERACAO: 'ENTREGA CONDOMINIO' });
        await insert('MLSTMODELONEGOCIO', { IDSTMODELONEGOCIO: 0, NOME: 'ATIVO' });
        await insert('MLMODELONEGOCIO', { IDMODELONEGOCIO: 1, IDMLOPERACAO: 1, DSMODELONEGOCIO: 'CONDOMINIO', BOXEXCLUSIVO: 1, STMODELONEGOCIO: 0 });

        await insert('MLENDERECO', { IDENDERECO: 400, LOGRADOURO: 'RUA DA MARCA DAGUA', NUMERO: '9', BAIRRO: 'CENTRO', CEP: '01001000' });

        await insert('MLINSTALL', {
            IDINSTALL: CONDO_R9_ID, IDSITE: 'SITE-R9', UUIDINSTALL: CONDO_R9_UUID,
            DSINSTALL: 'CONDOMINIO R9', IDINTEGRADOR: 1, IDOWNER: null,
        });

        await insert('MLMCM', {
            IDMCM: 401, SNMCM: MCM_R9, DSMCM: 'RECEPCAO', STMCM: 1,
            IDINSTALL: CONDO_R9_ID, IDENDERECO: 400,
            UUIDMCM: 'DDDDDDD4-0000-4000-8000-000000000401',
            DHATIVACAO: new Date('2024-01-10T12:00:00Z'),
            CAHTAVALIDITYMIN: 1440, APROVACAOAUTOMATICA: 1, FLBLOCKCADEIRANTE: 0, ENABLEOFFLINEPICKUP: 1,
            ISBROKER_MODULOCKER: 1, TECNOLOGIACOMUNICACAO: 2, VERSAOTABLET: '5.1.0', ETIQUETAMCM: 'ETQ-R9-01',
            MANAGEMENTNODEJS: 0, ISUPGRADED: 0,
        });

        await insert('MLMODULE', { IDMODULE: 401, IDMCM: 401, NRORDER: 1, DSMODULE: 'MODULO R9', SNMODULE: 'MOD-R9-01', IDTEMPLATEBOX: 1, STMLMODULE: 1 });

        await insert('MLUNIDADELOGICA', {
            IDUNIDADELOGICA: 401, IDMODULE: 401, IDMODELONEGOCIO: 1, DSUNIDADE: 'RECEPCAO',
            STUNIDADELOGICA: 0, UUIDUNIDADELOGICA: 'EEEEEEE4-0000-4000-8000-000000000401',
            DHATIVACAO: new Date('2024-01-10T12:00:00Z'),
        });

        await insert('MLBOX', {
            IDBOX: 401, IDUNIDADELOGICA: 401, NUMERO: 1, TAG: 11,
            IDTAMANHOBOX: 1, IDPARAMETRO: 1,
            LINHA: 1, COLUNA: 1, SITUACAO: 0, CHANNEL: 0, DRIVERBOX: 1,
        });

        await insert('MLUSUARIO', {
            IDUSUARIO: RESIDENT_R9_ID, NMUSUARIO: 'MORADOR R9', TELEFONE: '11999994001',
            UUIDUSUARIO: 'CCCCCCC4-0000-4000-8000-000000004001', GUID: 'guid-4001', TOKEN: 'fcm-4001',
            APPVERSION: '2.4.0', SYSTEMOP: 'android', FLCADEIRANTE: 0, FLRECEIVEINCOMMONBOXES: 1,
        });

        // Criada em 2024 e **pendente até hoje**, com o último câmbio de status
        // ontem. Os quatro campos novos vêm preenchidos: é o item de referência
        // das asserções de conteúdo.
        await insert('MLTRANSACAO', {
            IDTRANSACAO: TRANSACAO_ANTIGA_STATUS_RECENTE, IDUSUARIODEST: RESIDENT_R9_ID,
            UUIDTRANSACAO: '88888881-0000-4000-8000-000000000001',
            DHTRANSACAO: R9_DHTRANSACAO, DHVALIDITY: new Date('2024-05-12T09:00:00Z'),
            STTRANSACAO: 0, DTSTTRANSACAO: R9_DTSTTRANSACAO,
            ENTREGADOR: R9_ENTREGADOR, DELIVERYMODE: R9_DELIVERY_MODE, OBS: R9_OBS,
        });

        // Criada e finalizada dentro da janela. Os quatro campos ficam **nulos**
        // de propósito: o legado permite, e a ausência tem de chegar como `null`,
        // não como `0`/`''` inventados (`toNumber`/`toText` do assembler).
        await insert('MLTRANSACAO', {
            IDTRANSACAO: TRANSACAO_RECENTE, IDUSUARIODEST: RESIDENT_R9_ID,
            UUIDTRANSACAO: '88888882-0000-4000-8000-000000000002',
            DHTRANSACAO: new Date('2026-08-05T14:00:00Z'), DHVALIDITY: new Date('2026-08-07T14:00:00Z'),
            STTRANSACAO: 5, DTSTTRANSACAO: new Date('2026-08-05T18:30:00Z'),
            ENTREGADOR: null, DELIVERYMODE: null, OBS: null,
        });

        // Criada e encerrada em 2024 — fora dos dois recortes.
        await insert('MLTRANSACAO', {
            IDTRANSACAO: TRANSACAO_ANTIGA_PARADA, IDUSUARIODEST: RESIDENT_R9_ID,
            UUIDTRANSACAO: '88888883-0000-4000-8000-000000000003',
            DHTRANSACAO: new Date('2024-06-01T08:00:00Z'), DHVALIDITY: new Date('2024-06-03T08:00:00Z'),
            STTRANSACAO: 5, DTSTTRANSACAO: new Date('2024-06-02T10:20:00Z'),
            ENTREGADOR: 3, DELIVERYMODE: 0, OBS: 'ENTREGA ANTIGA',
        });

        // A locação é o que prende a transação ao install (§1.5)
        await insert('MLLOCACAO', { IDLOCACAO: 401, IDTRANSACAO: TRANSACAO_ANTIGA_STATUS_RECENTE, IDMCM: 401, IDBOX: 401, DHINICIO: R9_DHTRANSACAO });
        await insert('MLLOCACAO', { IDLOCACAO: 402, IDTRANSACAO: TRANSACAO_RECENTE, IDMCM: 401, IDBOX: 401, DHINICIO: new Date('2026-08-05T14:00:00Z') });
        await insert('MLLOCACAO', { IDLOCACAO: 403, IDTRANSACAO: TRANSACAO_ANTIGA_PARADA, IDMCM: 401, IDBOX: 401, DHINICIO: new Date('2024-06-01T08:00:00Z') });

        await insert('MLLOGTRANSACAO', { IDLOGTRANSACAO: 800101, IDTRANSACAO: TRANSACAO_ANTIGA_STATUS_RECENTE, IDSTTRANSACAO: 0, DHLOGTRANSACAO: R9_DHTRANSACAO, OBS: null });
    });
}
