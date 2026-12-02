import { PATTERN_METADATA } from '@nestjs/microservices/constants';
import { MessageBusServicesName } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-services';
import { LegacyCondoListItemInterface } from 'src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-list-item.interface';
import { LegacyCondoSnapshotInterface } from 'src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-snapshot.interface';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    CONDO_ALFA_UUID,
    CONDO_EASYTECH_UUID,
    MCM_ALFA_ATIVO,
    MCM_ALFA_INATIVO,
    MCM_KEYS,
    OPERATIONAL_KEYS,
    OPERATIONAL_KEYS_INATIVO,
    RESIDENT_COMPLEMENTO_VAZIO_ID,
    RESIDENT_COMPLETO_ID,
    RESIDENT_SEM_ENDERECO_ID,
    RESIDENT_SHARED_UUID,
    TRANSACAO_FORA_DO_INSTALL,
    TRANSACAO_PENDENTE,
    TRANSACAO_SEM_LOCACAO,
    TRANSACAO_TRILHA_NAO_MONOTONICA,
    UNIT_KIND_APTO_UUID,
    UNIT_KIND_BLOCO_UUID,
    seedLegacyCondos,
} from '../fixtures/legacy-condo.fixture';

/**
 * Teste de integração do leitor do legado (T1) contra **MSSQL real** via
 * Testcontainers (PROTOCOLO §5, §5.3).
 *
 * Cobre as asserções obrigatórias da task e o caminho feliz das três operações.
 * O container sobe uma vez por suíte; o dado é sintético (nunca a base de QA) e
 * as leituras não o alteram — o que a própria suíte verifica (R2).
 */

jest.setTimeout(600_000);

describe('LegacyImportReaderService (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let snapshot: LegacyCondoSnapshotInterface;

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        await seedLegacyCondos(harness.dataSource);
        snapshot = await harness.reader.buildSnapshot(CONDO_ALFA_UUID);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    describe('buildSnapshot', () => {

        it('monta o snapshot do condomínio com cabeçalho, endereço e carimbo de leitura', () => {
            expect(snapshot.condo.uuidInstall).toBe(CONDO_ALFA_UUID);
            expect(snapshot.condo.idSite).toBe('SITE-ALFA');
            expect(snapshot.condo.description).toBe('CONDOMINIO ALFA');
            expect(snapshot.condo.cnpj).toBe('03434672000101');
            expect(snapshot.condo.razaoSocial).toBe('CONDOMINIO ALFA LTDA');
            expect(snapshot.condo.endereco).toEqual({
                logradouro: 'RUA DAS ACACIAS',
                numero: '500',
                complemento: 'PORTARIA',
                bairro: 'CENTRO',
                cep: '01001000',
                cidade: 'SAO PAULO',
                uf: 'SAO PAULO',
            });
            expect(new Date(snapshot.readAt).getTime()).not.toBeNaN();
        });

        /**
         * §5.8.2 — prova o LEFT JOIN do passo 1 e habilita o `CondoOwnerMissing`
         * do T3. Com INNER JOIN o condomínio sumiria do snapshot.
         */
        it('traz `MLINSTALL` sem owner com cnpj, razão social e endereço nulos', async () => {
            const semOwner = await harness.reader.buildSnapshot(CONDO_EASYTECH_UUID);

            expect(semOwner.condo.uuidInstall).toBe(CONDO_EASYTECH_UUID);
            expect(semOwner.condo.description).toBe('CONDOMINIO COMERCIAL EASYTECH');
            expect(semOwner.condo.cnpj).toBeNull();
            expect(semOwner.condo.razaoSocial).toBeNull();
            expect(semOwner.condo.endereco).toEqual({
                logradouro: null,
                numero: null,
                complemento: null,
                bairro: null,
                cep: null,
                cidade: null,
                uf: null,
            });
            expect(semOwner.unitKinds).toEqual([]);
            expect(semOwner.modulockers).toEqual([]);
        });

        it('lista os tipos de complemento do owner na ordem do legado', () => {
            expect(snapshot.unitKinds).toEqual([
                { uuidTipoComplemento: UNIT_KIND_BLOCO_UUID, dsComplemento: 'BLOCO', ordem: 1 },
                { uuidTipoComplemento: UNIT_KIND_APTO_UUID, dsComplemento: 'APTO', ordem: 2 },
            ]);
        });

        it('traz os valores padrão de unidade por Modulocker', () => {
            expect(snapshot.unitValues).toEqual([
                { snMcm: MCM_ALFA_ATIVO, uuidTipoComplemento: UNIT_KIND_BLOCO_UUID, vlComplemento: 'A', ordem: 1 },
                { snMcm: MCM_ALFA_ATIVO, uuidTipoComplemento: UNIT_KIND_APTO_UUID, vlComplemento: '101', ordem: 2 },
            ]);
        });

        it('traz os Modulockers com as colunas de configuração de `MLMCM`', () => {
            expect(snapshot.modulockers.map((mcm) => mcm.snMcm)).toEqual([MCM_ALFA_ATIVO, MCM_ALFA_INATIVO]);

            const ativo = snapshot.modulockers[0];
            expect(ativo.stMcm).toBe(1);
            expect(ativo.dsMcm).toBe('RECEPCAO');
            expect(ativo.cahtaValidityMin).toBe(1440);
            expect(ativo.aprovacaoAutomatica).toBe(1);
            expect(ativo.flBlockCadeirante).toBe(0);
            expect(ativo.enableOfflinePickup).toBe(1);
            expect(ativo.isBrokerModulocker).toBe(1);
            expect(ativo.tecnologiaComunicacao).toBe(2);
            expect(ativo.versaoTablet).toBe('5.1.0');
            expect(ativo.etiquetaMcm).toBe('ETQ-01');
            expect(ativo.dhAtivacao).toBe('2026-01-10T12:00:00.000Z');
            // As duas colunas vêm de mapeamentos diferentes da mesma tabela
            expect(ativo.managementnodejs).toBe(1);
            expect(ativo.isUpgraded).toBe(0);

            const inativo = snapshot.modulockers[1];
            expect(inativo.stMcm).toBe(0);
            expect(inativo.managementnodejs).toBe(0);
            expect(inativo.isUpgraded).toBe(1);
        });

        it('traz a geometria dos módulos e dos boxes', () => {
            const [ativo, inativo] = snapshot.modulockers;

            expect(ativo.modules.map((module) => module.nrOrder)).toEqual([1, 2]);
            expect(ativo.modules[0].snModule).toBe('MOD-01');
            expect(ativo.modules[0].idTemplateBox).toBe(1);
            expect(ativo.modules[0].skuTemplateBox).toBe('123A');
            expect(ativo.modules[0].dsTemplateBox).toBe('MOD1-116');

            expect(ativo.modules[0].boxes.map((box) => [box.numero, box.tag, box.tamanho])).toEqual([
                [1, 1, 'G'],
                [2, 2, 'P'],
                // HMI do armário Delphi original (§1.6.3)
                [3, 65535, 'C'],
            ]);
            expect(ativo.modules[1].boxes).toHaveLength(2);
            expect(inativo.modules).toHaveLength(1);
            expect(inativo.modules[0].boxes).toHaveLength(1);
        });

        /** Insumo do T5 — `IDPARAMETRO` vira configuração do box em `tbl_503` (§1.6.6) */
        it('traz `idParametro` em todo box', () => {
            const boxes = snapshot.modulockers.flatMap((mcm) => mcm.modules).flatMap((module) => module.boxes);

            expect(boxes).toHaveLength(6);
            for (const box of boxes) {
                expect(box.idParametro).not.toBeNull();
                expect(box.idParametro).not.toBeUndefined();
                expect(typeof box.idParametro).toBe('number');
            }
            expect(boxes.map((box) => box.idParametro)).toEqual([1, 7, 9, 1, 8, 2]);
        });

        /** §2.1 — catálogo completo e 1 unidade lógica por módulo */
        it('traz `businessModels` e `logicalUnits` completos', () => {
            expect(snapshot.businessModels).toEqual([
                { idModeloNegocio: 1, idMlOperacao: 1, dsModeloNegocio: 'CONDOMINIO', dsOperacao: 'ENTREGA CONDOMINIO', boxExclusivo: 1, stModeloNegocio: 0 },
                { idModeloNegocio: 2, idMlOperacao: 2, dsModeloNegocio: 'LOCACAO', dsOperacao: 'LOCACAO PROPRIA', boxExclusivo: 0, stModeloNegocio: 0 },
                { idModeloNegocio: 3, idMlOperacao: 3, dsModeloNegocio: 'TESTE LOCACAO TERCEIROS', dsOperacao: 'LOCACAO TERCEIROS', boxExclusivo: 0, stModeloNegocio: 1 },
                { idModeloNegocio: 5, idMlOperacao: 2, dsModeloNegocio: 'LOCACAO', dsOperacao: 'LOCACAO PROPRIA', boxExclusivo: 0, stModeloNegocio: 0 },
            ]);

            const modules = snapshot.modulockers.flatMap((mcm) => mcm.modules);
            expect(snapshot.logicalUnits).toHaveLength(modules.length);
            expect(new Set(snapshot.logicalUnits.map((unit) => unit.idModule)).size).toBe(modules.length);

            expect(snapshot.logicalUnits.map((unit) => [unit.snMcm, unit.dsUnidade, unit.idModeloNegocio])).toEqual([
                [MCM_ALFA_ATIVO, 'RECEPCAO', 1],
                [MCM_ALFA_ATIVO, 'GARAGEM', 1],
                [MCM_ALFA_INATIVO, 'LOCACAO', 2],
            ]);
            expect(snapshot.logicalUnits[0].uuidUnidadeLogica).toBe('EEEEEEE1-0000-4000-8000-000000000001');
            expect(snapshot.logicalUnits[0].stUnidadeLogica).toBe(0);
            expect(snapshot.logicalUnits[0].dhAtivacao).toBe('2026-01-10T12:00:00.000Z');
        });

        /** R9 — nenhuma chave de configuração é descartada em silêncio */
        it('traz todas as chaves semeadas de `MLPARAMETROOPERACIONAL` e `MLMCMPARAMETER`', () => {
            const esperadoOperacional = [
                ...OPERATIONAL_KEYS.map((chave) => `${MCM_ALFA_ATIVO}|${chave}`),
                ...OPERATIONAL_KEYS_INATIVO.map((chave) => `${MCM_ALFA_INATIVO}|${chave}`),
            ].sort();
            const recebidoOperacional = snapshot.settings.operational
                .map((setting) => `${setting.snMcm}|${setting.chave}`)
                .sort();

            expect(OPERATIONAL_KEYS).toHaveLength(141);
            expect(recebidoOperacional).toEqual(esperadoOperacional);

            const esperadoMcm = [1, 2]
                .flatMap((idMcm) => MCM_KEYS.map((chave) => `${idMcm === 1 ? MCM_ALFA_ATIVO : MCM_ALFA_INATIVO}|${chave}`))
                .sort();
            const recebidoMcm = snapshot.settings.mcm.map((setting) => `${setting.snMcm}|${setting.chave}`).sort();

            expect(MCM_KEYS).toHaveLength(10);
            expect(recebidoMcm).toEqual(esperadoMcm);

            // o valor viaja as-is, sem conversão nem roteamento (§2.4 é do ews034)
            const contactPhone = snapshot.settings.operational.find((setting) => setting.chave === 'CONTACTPHONE');
            expect(contactPhone.valor).toBe(`alfa-01:CONTACTPHONE`);
        });

        /**
         * §1.4 — a consulta de `findByUuidUsuario` (`user.service.ts:485-490`)
         * exclui usuário com qualquer `MLCOMPLEMENTO` vazio. O leitor da
         * importação **não herda** esse filtro.
         */
        it('traz o morador com `MLCOMPLEMENTO` vazio, com o valor vazio preservado', () => {
            expect(snapshot.residents).toHaveLength(3);

            const incompleto = snapshot.residents.find((resident) => resident.nmUsuario === 'MORADOR CADASTRO INCOMPLETO');
            expect(incompleto).toBeDefined();

            const complementos = incompleto.vinculos[0].complementos;
            expect(complementos).toEqual([
                { uuidTipoComplemento: UNIT_KIND_BLOCO_UUID, vlComplemento: '', ordem: 1 },
                { uuidTipoComplemento: UNIT_KIND_APTO_UUID, vlComplemento: '202', ordem: 2 },
            ]);
            expect(incompleto.vinculos[0].snMcm).toBe(MCM_ALFA_ATIVO);
            expect(incompleto.vinculos[0].stUsuario).toBe(1);
        });

        /**
         * §5.7.3 — `UUIDUSUARIO` não é único no legado. O agrupamento é por
         * `IDUSUARIO`; dois moradores com o mesmo UUID continuam sendo dois.
         */
        it('não colapsa moradores que compartilham o `UUIDUSUARIO`', () => {
            const comUuidRepetido = snapshot.residents.filter((resident) => resident.uuidUsuario === RESIDENT_SHARED_UUID);

            expect(comUuidRepetido).toHaveLength(2);
            expect(comUuidRepetido.map((resident) => resident.telefone).sort()).toEqual(['11999990001', '11999990002']);
        });

        it('traz o morador sem endereço, com vínculo e sem complementos', () => {
            const semEndereco = snapshot.residents.find((resident) => resident.nmUsuario === 'MORADOR SEM ENDERECO');

            expect(semEndereco.vinculos).toHaveLength(1);
            expect(semEndereco.vinculos[0].complementos).toEqual([]);
            expect(semEndereco.vinculos[0].flUserAdm).toBe(1);
        });

        it('traz o morador completo com todos os campos de conta e destinatário', () => {
            const completo = snapshot.residents.find((resident) => resident.telefone === '11999990001');

            expect(completo.nmUsuario).toBe('MORADOR COMPLETO');
            expect(completo.guid).toBe('guid-1001');
            expect(completo.token).toBe('fcm-1001');
            expect(completo.appVersion).toBe('2.4.0');
            expect(completo.systemOp).toBe('android');
            expect(completo.flCadeirante).toBe(0);
            expect(completo.flReceiveInCommonBoxes).toBe(1);
            expect(completo.vinculos[0].complementos).toEqual([
                { uuidTipoComplemento: UNIT_KIND_BLOCO_UUID, vlComplemento: 'A', ordem: 1 },
                { uuidTipoComplemento: UNIT_KIND_APTO_UUID, vlComplemento: '101', ordem: 2 },
            ]);
        });

        it('agrega os `stats` das transações do install', () => {
            expect(snapshot.stats.deliveriesTotal).toBe(3);
            // Pendente é o complemento de `FINISHED_TRANSACTION_STATUSES` (ec010):
            // a EXPIRADA (4) e a AGUARDANDO_RETIRADA (0); a FINALIZADA (5) não conta.
            expect(snapshot.stats.deliveriesPending).toBe(2);
            expect(snapshot.stats.lastTransactionAt).toBe('2026-03-05T08:00:00.000Z');
        });

        /** O snapshot unificado é do ews034 (T3); o ews027 devolve vazio */
        it('devolve `draftSettings` vazio', () => {
            expect(snapshot.draftSettings).toEqual([]);
        });

        it('recusa `uuidInstall` inexistente ou inválido', async () => {
            await expect(harness.reader.buildSnapshot('00000000-0000-4000-8000-000000000000')).rejects.toThrow(/não encontrado/);
            await expect(harness.reader.buildSnapshot('nao-e-um-uuid')).rejects.toThrow(/não encontrado/);
            await expect(harness.reader.buildSnapshot(null)).rejects.toThrow(/obrigatório/);
        });
    });

    describe('listCondos', () => {

        /**
         * §1.4 — `user.service.ts:544` filtra condomínio sem unidades. A listagem
         * da importação **não herda** esse filtro: o EASYTECH não tem owner, nem
         * tipos de complemento, nem MCM, e mesmo assim aparece.
         */
        it('lista o condomínio sem unidades', async () => {
            const result = await harness.reader.listCondos({ where: {}, offset: 0, limit: 50 });
            const items = result.data as LegacyCondoListItemInterface[];

            expect(result.info.total).toBe(2);
            expect(result.info.size).toBe(2);

            const easytech = items.find((item) => item.id === CONDO_EASYTECH_UUID);
            expect(easytech).toBeDefined();
            expect(easytech.mcmCount).toBe(0);
            expect(easytech.userCount).toBe(0);
            expect(easytech.activeMcmCount).toBe(0);
            expect(easytech.businessModel).toBe(0);
            expect(easytech.cnpj).toBe('');
            expect(easytech.razaoSocial).toBe('');
            expect(easytech.lastTransactionAt).toBeNull();
        });

        it('traz os agregados do condomínio com Modulockers e moradores', async () => {
            const result = await harness.reader.listCondos({ where: {}, offset: 0, limit: 50 });
            const alfa = (result.data as LegacyCondoListItemInterface[]).find((item) => item.id === CONDO_ALFA_UUID);

            expect(alfa.site).toBe('SITE-ALFA');
            expect(alfa.description).toBe('CONDOMINIO ALFA');
            expect(alfa.cnpj).toBe('03434672000101');
            expect(alfa.mcmCount).toBe(2);
            expect(alfa.activeMcmCount).toBe(1);
            expect(alfa.userCount).toBe(3);
            // 2 unidades lógicas no modelo 1 contra 1 no modelo 2
            expect(alfa.businessModel).toBe(1);
            expect(alfa.lastTransactionAt).toBe('2026-03-05T08:00:00.000Z');
        });

        it('filtra por `status` ativo e inativo', async () => {
            const ativos = await harness.reader.listCondos({ where: {}, offset: 0, limit: 50, status: 'active' });
            const inativos = await harness.reader.listCondos({ where: {}, offset: 0, limit: 50, status: 'inactive' });
            const todos = await harness.reader.listCondos({ where: {}, offset: 0, limit: 50, status: 'all' });

            expect((ativos.data as LegacyCondoListItemInterface[]).map((item) => item.id)).toEqual([CONDO_ALFA_UUID]);
            expect((inativos.data as LegacyCondoListItemInterface[]).map((item) => item.id)).toEqual([CONDO_EASYTECH_UUID]);
            expect(todos.info.total).toBe(2);
        });

        it('filtra pelo `where` no molde de `LegacyCondoFilter`', async () => {
            const porDescricao = await harness.reader.listCondos({
                where: { description: { _type: 'ilike', _value: '%ALFA%' } },
                offset: 0,
                limit: 50,
            });
            const porId = await harness.reader.listCondos({ where: { id: CONDO_EASYTECH_UUID }, offset: 0, limit: 50 });
            const porSite = await harness.reader.listCondos({ where: { site: ['SITE-ALFA', 'SITE-EASY'] }, offset: 0, limit: 50 });
            const ignorado = await harness.reader.listCondos({ where: { colunaInexistente: 'x' }, offset: 0, limit: 50 });

            expect((porDescricao.data as LegacyCondoListItemInterface[]).map((item) => item.id)).toEqual([CONDO_ALFA_UUID]);
            expect(porDescricao.info.total).toBe(1);
            expect((porId.data as LegacyCondoListItemInterface[]).map((item) => item.id)).toEqual([CONDO_EASYTECH_UUID]);
            expect(porSite.info.total).toBe(2);
            expect(ignorado.info.total).toBe(2);
        });

        it('pagina preservando o total', async () => {
            const primeira = await harness.reader.listCondos({ where: {}, offset: 0, limit: 1 });
            const segunda = await harness.reader.listCondos({ where: {}, offset: 1, limit: 1 });

            expect(primeira.info).toEqual({ total: 2, size: 1, offset: 0, limit: 1 });
            expect(segunda.info).toEqual({ total: 2, size: 1, offset: 1, limit: 1 });
            expect(primeira.data[0].id).not.toBe(segunda.data[0].id);
        });
    });

    describe('readDeliveries', () => {

        it('devolve as encomendas do install, com o box resolvido quando há locação', async () => {
            const page = await harness.reader.readDeliveries({ uuidInstall: CONDO_ALFA_UUID, offset: 0, limit: 50 });

            expect(page.uuidInstall).toBe(CONDO_ALFA_UUID);
            expect(page.total).toBe(3);
            // Da mais nova para a mais antiga: quem acompanha a migração de um
            // condomínio de 91 mil transações vê o material recente primeiro.
            expect(page.items.map((item) => item.idTransacao)).toEqual([
                TRANSACAO_TRILHA_NAO_MONOTONICA,
                TRANSACAO_PENDENTE,
                TRANSACAO_SEM_LOCACAO,
            ]);
            // Transação de nenhum install não vaza para a página (recorte do §1.5)
            expect(page.items.map((item) => item.idTransacao)).not.toContain(TRANSACAO_FORA_DO_INSTALL);

            const comLocacao = page.items.find((item) => item.idTransacao === TRANSACAO_TRILHA_NAO_MONOTONICA);
            expect(comLocacao.snMcm).toBe(MCM_ALFA_ATIVO);
            expect(comLocacao.tag).toBe(1);
            expect(comLocacao.tamanho).toBe('G');
            expect(comLocacao.idUsuarioDest).toBe(RESIDENT_COMPLETO_ID);
            expect(comLocacao.dhTransacao).toBe('2026-03-01T19:27:30.000Z');
            // A entrega e o desfecho vêm de `MLLOCACAO`, não de `DHTRANSACAO`
            expect(comLocacao.dhInicio).toBe('2026-03-01T19:27:30.000Z');
            expect(comLocacao.dhFim).toBe('2026-03-01T19:40:08.000Z');
            expect(comLocacao.dhValidity).toBe('2026-03-03T19:27:30.000Z');
            expect(comLocacao.stTransacao).toBe(5);
        });

        /** Sem `MLLOCACAO` o box não resolve — insumo do `DeliveryBoxUnresolved` (§5.4) */
        it('devolve a encomenda sem locação, com box nulo', async () => {
            const page = await harness.reader.readDeliveries({ uuidInstall: CONDO_ALFA_UUID, offset: 0, limit: 50 });
            const semLocacao = page.items.find((item) => item.idTransacao === TRANSACAO_SEM_LOCACAO);

            expect(semLocacao.idUsuarioDest).toBe(RESIDENT_COMPLEMENTO_VAZIO_ID);
            expect(semLocacao.snMcm).toBeNull();
            // Sem locação não há entrega nem desfecho a afirmar
            expect(semLocacao.dhInicio).toBeNull();
            expect(semLocacao.dhFim).toBeNull();
            expect(semLocacao.tag).toBeNull();
            expect(semLocacao.tamanho).toBeNull();
        });

        /**
         * §5.6.3 — a trilha **não é monotônica**. O fixture insere os logs fora
         * de ordem e com `DHLOGTRANSACAO` fora de ordem: só a ordenação por
         * `IDLOGTRANSACAO` produz `8 → 0 → 5`.
         */
        it('devolve a trilha `MLLOGTRANSACAO` ordenada por `IDLOGTRANSACAO`', async () => {
            const page = await harness.reader.readDeliveries({ uuidInstall: CONDO_ALFA_UUID, offset: 0, limit: 50 });
            const trilha = page.items.find((item) => item.idTransacao === TRANSACAO_TRILHA_NAO_MONOTONICA).logs;

            expect(trilha.map((log) => log.idLogTransacao)).toEqual([674946, 674947, 674948]);
            expect(trilha.map((log) => log.idStTransacao)).toEqual([8, 0, 5]);
            expect(trilha.map((log) => log.nome)).toEqual([
                'APROVACAO_PENDENTE_BOX_ABERTO',
                'AGUARDANDO_RETIRADA',
                'FINALIZADA',
            ]);
            // ordenar por data daria 0 -> 8 -> 5
            expect(trilha.map((log) => log.dhLogTransacao)).toEqual([
                '2026-03-01T19:27:38.000Z',
                '2026-03-01T19:27:31.000Z',
                '2026-03-01T19:40:08.000Z',
            ]);
            // `OBS` é o único texto livre da trilha e é preservado (R9)
            expect(trilha.map((log) => log.obs)).toEqual(['porta aberta', null, 'finalizada']);
        });

        it('filtra por `since` e por `onlyPending`', async () => {
            const desde = await harness.reader.readDeliveries({
                uuidInstall: CONDO_ALFA_UUID, offset: 0, limit: 50, since: '2026-03-01T00:00:00.000Z',
            });
            const pendentes = await harness.reader.readDeliveries({
                uuidInstall: CONDO_ALFA_UUID, offset: 0, limit: 50, onlyPending: true,
            });

            expect(desde.items.map((item) => item.idTransacao)).toEqual([TRANSACAO_TRILHA_NAO_MONOTONICA, TRANSACAO_PENDENTE]);
            expect(desde.total).toBe(2);
            expect(pendentes.items.map((item) => item.idTransacao)).toEqual([TRANSACAO_PENDENTE, TRANSACAO_SEM_LOCACAO]);
            expect(pendentes.total).toBe(2);
        });

        /**
         * A ordem é a do `IDTRANSACAO` decrescente, e não a da data: em QA há
         * 9.085 linhas com o mesmo `DHTRANSACAO` ao segundo, e `OFFSET/FETCH`
         * sobre coluna com empate devolveria a mesma transação em duas páginas.
         */
        it('pagina da mais nova para a mais antiga, sem repetir nem pular item', async () => {
            const primeira = await harness.reader.readDeliveries({ uuidInstall: CONDO_ALFA_UUID, offset: 0, limit: 2 });
            const segunda = await harness.reader.readDeliveries({ uuidInstall: CONDO_ALFA_UUID, offset: 2, limit: 2 });

            const ids = [...primeira.items, ...segunda.items].map((item) => item.idTransacao);

            expect(ids).toEqual([
                TRANSACAO_TRILHA_NAO_MONOTONICA,
                TRANSACAO_PENDENTE,
                TRANSACAO_SEM_LOCACAO,
            ]);
            expect(new Set(ids).size).toBe(ids.length);
            expect(ids).toEqual([...ids].sort((left, right) => right - left));
        });

        it('pagina preservando o total', async () => {
            const page = await harness.reader.readDeliveries({ uuidInstall: CONDO_ALFA_UUID, offset: 1, limit: 1 });

            expect(page.total).toBe(3);
            expect(page.offset).toBe(1);
            expect(page.limit).toBe(1);
            expect(page.items.map((item) => item.idTransacao)).toEqual([TRANSACAO_PENDENTE]);
            expect(page.items[0].logs.map((log) => log.idLogTransacao)).toEqual([674950]);
        });
    });

    /** Os 3 patterns da §6.1 respondendo pelo controller registrado no módulo */
    describe('BusLegacyImportController', () => {

        it('responde aos três patterns de leitura', async () => {
            const lista = await harness.controller.handleList({ where: {}, offset: 0, limit: 50 });
            const condoSnapshot = await harness.controller.handleSnapshot({ uuidInstall: CONDO_ALFA_UUID });
            const deliveries = await harness.controller.handleDeliveries({ uuidInstall: CONDO_ALFA_UUID, offset: 0, limit: 50 });

            expect(lista.info.total).toBe(2);
            expect(condoSnapshot.condo.uuidInstall).toBe(CONDO_ALFA_UUID);
            expect(deliveries.total).toBe(3);
        });

        /**
         * `set-app-only` chegou com o T8 — ver `tasks/T08-ews027-app-only.md`.
         *
         * O T1 deixou aqui a asserção inversa (`handleSetAppOnly` indefinido) como
         * marcador de que o handler ainda não existia. Entregue o T8, o marcador
         * passou a afirmar o contrário do código, e foi substituído por esta
         * asserção — com autorização explícita para editar spec existente
         * (protocolo §2). A cobertura **aumenta**: além da existência do método,
         * prova que o `@MessagePattern` registrado é o `cmd` do contrato do T0,
         * que é o que o ews034 usa para alcançar o handler. Método presente com
         * pattern errado seria invisível para a asserção antiga e para esta não é.
         */
        it('implementa `set-app-only` no cmd do contrato', () => {
            const handler = (harness.controller as any).handleSetAppOnly;
            expect(typeof handler).toBe('function');

            const metadata = Reflect.getMetadata(PATTERN_METADATA, handler);
            const patterns = Array.isArray(metadata) ? metadata : [metadata];

            expect(patterns).toContainEqual({ cmd: MessageBusServicesName.ews027_legacyImportSetAppOnly });
        });
    });

    /**
     * R2 — a análise nunca escreve no destino, e o leitor nunca escreve no
     * legado. Contagem de linhas antes e depois de exercitar as três operações,
     * mais o valor de `MLMCM.MANAGEMENTNODEJS`, que é a coluna que o T8 grava.
     */
    describe('R2 — leitura pura', () => {

        const TABELAS = [
            'MLINSTALL', 'MLOWNER', 'MLENDERECO', 'MLCIDADE', 'MLUF',
            'MLOWNER_MLTIPOCOMPLEMENTO', 'MLTIPOCOMPLEMENTO', 'MLMCM', 'MLMODULE',
            'MLUNIDADELOGICA', 'MLBOX', 'MLTAMANHOBOX', 'MLTEMPLATEBOX',
            'MLMCM_COMPLEMENTOPADRAO', 'MLGRUPOUSUARIO', 'MLGRUPOUSUARIO_MLUSUARIO',
            'MLUSUARIO', 'MLUSUARIO_MLENDERECO', 'MLCOMPLEMENTO',
            'MLPARAMETROOPERACIONAL', 'MLMCMPARAMETER', 'MLMODELONEGOCIO', 'MLOPERACAO',
            'MLSTMODELONEGOCIO', 'MLTRANSACAO', 'MLLOCACAO', 'MLLOGTRANSACAO', 'MLSTTRANSACAO',
        ];

        const contar = async (): Promise<Record<string, number>> => {
            const counts: Record<string, number> = {};
            for (const tabela of TABELAS) {
                const [{ total }] = await harness.dataSource.query(`SELECT COUNT(*) total FROM ${tabela}`);
                counts[tabela] = Number(total);
            }
            return counts;
        };

        const managementNodeJs = async (): Promise<unknown[]> =>
            harness.dataSource.query('SELECT SNMCM, MANAGEMENTNODEJS FROM MLMCM ORDER BY SNMCM');

        it('não escreve nada no MSSQL', async () => {
            const antes = await contar();
            const flagsAntes = await managementNodeJs();

            await harness.reader.listCondos({ where: {}, offset: 0, limit: 50 });
            await harness.reader.buildSnapshot(CONDO_ALFA_UUID);
            await harness.reader.buildSnapshot(CONDO_EASYTECH_UUID);
            await harness.reader.readDeliveries({ uuidInstall: CONDO_ALFA_UUID, offset: 0, limit: 50 });

            expect(await contar()).toEqual(antes);
            // O T8 é o único autorizado a gravar esta coluna — aqui ela não muda
            expect(await managementNodeJs()).toEqual(flagsAntes);
        });
    });
});
