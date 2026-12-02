import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    LEGACY_DELIVERER_OPTIONS,
    LEGACY_DELIVERY_SETTING_KEYS,
    LEGACY_REGULAR_DELIVERY_MODE_OPTIONS,
    LEGACY_SIREN_MODE_OPTIONS,
} from "src/common/constants/legacy-registry.constants";
import { flagsDeIdParametro } from "src/common/helper/box.helper";

/** O modulocker não existe. */
export class RegistryModulockerNotFoundError extends Error {}

export interface RegistryPage {
    info: { total: number; size: number; offset: number; limit: number };
    data: Array<Record<string, unknown>>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * A leitura do cadastro legado como a ficha do MCMManut a mostra: a aba
 * Pesquisa e o que o form carrega ao abrir um modulocker.
 */
@Injectable()
export class RegistryQueryService {

    private static readonly MAX_PAGE = 100;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     * A aba Pesquisa (`ufrmModulocker.pas:1393-1477`): o filtro do form —
     * número do modulocker, descrição, cidade ou UF —, mais o nome e o site do
     * condomínio e o número de série, e as mesmas colunas da grade, com o
     * protobuffer e o `MANAGEMENTNODEJS` que pinta a linha.
     *
     * Endereço, cidade e status entram por `LEFT JOIN`: no form eles são
     * `INNER`, e o modulocker sem endereço some da pesquisa.
     */
    async search(query: { search?: string; offset?: number; limit?: number }): Promise<RegistryPage> {

        const offset = Math.max(0, Math.trunc(Number(query?.offset) || 0));
        const limit = Math.min(RegistryQueryService.MAX_PAGE, Math.max(1, Math.trunc(Number(query?.limit) || 20)));

        const params: unknown[] = [offset, limit];
        const term = String(query?.search ?? '').trim();
        let filter = '1 = 1';

        if (term) {
            params.push(`%${term}%`);
            const like = `@${params.length - 1}`;
            const byId = /^\d+$/.test(term) ? `M.IDMCM = ${Number(term)} OR ` : '';
            filter = `( ${byId}M.DSMCM LIKE ${like} OR C.DSCIDADE LIKE ${like} OR U.UF LIKE ${like}`
                + ` OR I.DSINSTALL LIKE ${like} OR I.IDSITE LIKE ${like} OR M.SNMCM LIKE ${like} )`;
        }

        const rows = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm, M.DSMCM, M.SNMCM, MM.DSMODELOMCM,
                   M.STMCM, SM.NOME statusName, I.IDSITE, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall,
                   E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP, C.DSCIDADE, U.UF,
                   INT.NMINTEGRADOR, G.DSGRUPOUSUARIO, I.DSINSTALL, M.PROTOBUFFER, SP.NOME protobufferName,
                   M.MANAGEMENTNODEJS,
                   ( SELECT COUNT(*) FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                      WHERE GU.IDGRUPOUSUARIO = G.IDGRUPOUSUARIO AND ISNULL(GU.STUSUARIO, 0) = 0 ) activeUsers,
                   COUNT(*) OVER () total
            FROM MLMCM M WITH(NOLOCK)
                LEFT JOIN MLSTMCM SM WITH(NOLOCK) ON ( SM.IDSTMCM = M.STMCM )
                LEFT JOIN MLMODELOMCM MM WITH(NOLOCK) ON ( MM.IDMODELOMCM = M.IDMODELOMCM )
                LEFT JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                LEFT JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                LEFT JOIN MLUF U WITH(NOLOCK) ON ( U.IDUF = C.IDUF )
                LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
                LEFT JOIN MLINTEGRADOR INT WITH(NOLOCK) ON ( INT.IDINTEGRADOR = I.IDINTEGRADOR )
                LEFT JOIN MLSTPROTOBUFFER SP WITH(NOLOCK) ON ( SP.IDSTPROTOBUFFER = M.PROTOBUFFER )
                OUTER APPLY ( ${RegistryQueryService.groupOfMcm('M.IDMCM')} ) G
            WHERE ${filter}
            ORDER BY M.IDMCM DESC
            OFFSET @0 ROWS FETCH NEXT @1 ROWS ONLY
        `, params) ?? [];

        return {
            info: { total: Number(rows[0]?.total ?? 0), size: rows.length, offset, limit },
            data: rows.map((row) => ({
                id: row.uuidMcm,
                legacyId: Number(row.IDMCM),
                description: row.DSMCM ?? '',
                serialNumber: row.SNMCM ?? '',
                model: row.DSMODELOMCM ?? null,
                status: { id: RegistryQueryService.number(row.STMCM), name: row.statusName ?? null },
                condoId: row.uuidInstall ?? null,
                condoDescription: row.DSINSTALL ?? '',
                site: row.IDSITE ?? '',
                address: {
                    street: row.LOGRADOURO ?? '',
                    number: row.NUMERO ?? '',
                    complement: row.COMPLEMENTO ?? '',
                    district: row.BAIRRO ?? '',
                    zipCode: row.CEP ?? '',
                    city: row.DSCIDADE ?? '',
                    uf: row.UF ?? '',
                },
                integrator: row.NMINTEGRADOR ?? null,
                userGroup: row.DSGRUPOUSUARIO ?? null,
                activeUsers: Number(row.activeUsers ?? 0),
                protobuffer: RegistryQueryService.ref(row.PROTOBUFFER, row.protobufferName),
                managementNodejs: Number(row.MANAGEMENTNODEJS ?? 0) === 1,
            })),
        };
    }

    /**
     * O modulocker como o form o carrega (`ufrmModulocker.pas:1685-1768`):
     * owner, endereço, instalação, a ficha, os combos de entrega, os tipos de
     * complemento, os grupos e os armários com as portas.
     */
    async find(uuid: string): Promise<Record<string, unknown>> {

        const mcm = await this.findMcm(uuid);
        const idMcm = Number(mcm.IDMCM);

        const [complementTypes, modules, boxes, settings, group] = await Promise.all([
            this.dataSource.query(`
                SELECT T.IDTIPOCOMPLEMENTO, LOWER(CONVERT(VARCHAR(36), T.UUIDTIPOCOMPLEMENTO)) uuid,
                       T.DSCOMPLEMENTO, MT.ORDEM
                FROM MLMCM_MLTIPOCOMPLEMENTO MT WITH(NOLOCK)
                    JOIN MLTIPOCOMPLEMENTO T WITH(NOLOCK) ON ( T.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO )
                WHERE MT.IDMCM = @0
                ORDER BY MT.ORDEM, T.IDTIPOCOMPLEMENTO
            `, [idMcm]),
            this.dataSource.query(`
                SELECT MD.IDMODULE, MD.NRORDER, MD.DSMODULE, MD.OBS, MD.SNMODULE, MD.BRIDGEADDR,
                       MD.IDTEMPLATEBOX, TB.DSTEMPLATEBOX,
                       UL.IDUNIDADELOGICA, LOWER(CONVERT(VARCHAR(36), UL.UUIDUNIDADELOGICA)) uuidUnidadeLogica,
                       UL.DSUNIDADE, UL.IDMODELONEGOCIO, MN.DSMODELONEGOCIO, UL.STUNIDADELOGICA
                FROM MLMODULE MD WITH(NOLOCK)
                    LEFT JOIN MLTEMPLATEBOX TB WITH(NOLOCK) ON ( TB.IDTEMPLATEBOX = MD.IDTEMPLATEBOX )
                    LEFT JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                    LEFT JOIN MLMODELONEGOCIO MN WITH(NOLOCK) ON ( MN.IDMODELONEGOCIO = UL.IDMODELONEGOCIO )
                WHERE MD.IDMCM = @0
                ORDER BY MD.NRORDER, MD.IDMODULE
            `, [idMcm]),
            this.dataSource.query(`
                SELECT B.IDBOX, B.IDUNIDADELOGICA, MD.IDMODULE, B.TAG, B.NUMERO, B.LINHA, B.COLUNA, B.SITUACAO,
                       B.IDPARAMETRO, P.DSPARAMETRO, B.IDTAMANHOBOX, T.DESCRICAO, T.ALTURA, T.LARGURA, T.PROFUNDIDADE
                FROM MLBOX B WITH(NOLOCK)
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                    LEFT JOIN MLPARAMETRO P WITH(NOLOCK) ON ( P.IDPARAMETRO = B.IDPARAMETRO )
                    LEFT JOIN MLTAMANHOBOX T WITH(NOLOCK) ON ( T.IDTAMANHOBOX = B.IDTAMANHOBOX )
                WHERE MD.IDMCM = @0
                ORDER BY MD.NRORDER, B.NUMERO, B.IDBOX
            `, [idMcm]),
            this.dataSource.query(`
                SELECT 'operational' source, CHAVE, VALOR FROM MLPARAMETROOPERACIONAL WITH(NOLOCK)
                 WHERE IDMCM = @0 AND CHAVE IN (@1, @2, @3)
                UNION ALL
                SELECT 'mcm' source, CHAVE, VALOR FROM MLMCMPARAMETER WITH(NOLOCK)
                 WHERE IDMCM = @0 AND CHAVE = @4
            `, [
                idMcm,
                LEGACY_DELIVERY_SETTING_KEYS.deliverer,
                LEGACY_DELIVERY_SETTING_KEYS.sirenMode,
                LEGACY_DELIVERY_SETTING_KEYS.regularDeliveryMode,
                LEGACY_DELIVERY_SETTING_KEYS.viewQrCode,
            ]),
            this.dataSource.query(`
                SELECT G.IDGRUPOUSUARIO, G.DSGRUPOUSUARIO, BO.IDGRUPOUSUARIO idBackoffice, BO.DSGRUPO
                FROM ( ${RegistryQueryService.groupOfMcm('@0')} ) G
                    OUTER APPLY (
                        SELECT TOP 1 B.IDGRUPOUSUARIO, B.DSGRUPO FROM MLGRUPOUSUARIOBACKOFFICE B WITH(NOLOCK)
                        WHERE B.IDUNIDADELOGICA = G.IDUNIDADELOGICA ORDER BY B.IDGRUPOUSUARIO
                    ) BO
            `, [idMcm]),
        ]);

        const settingOf = (key: string) => (settings ?? []).find((row) => row.CHAVE === key)?.VALOR ?? null;
        const option = (value: string | null, options: Record<string, string>) =>
            value === null ? null : { value: Number(value), name: options[String(Number(value))] ?? null };
        const boxesOf = (idModule: number) => (boxes ?? [])
            .filter((box) => Number(box.IDMODULE) === idModule)
            .map((box) => RegistryQueryService.boxView(box));

        return {
            id: mcm.uuidMcm,
            legacyId: idMcm,
            serialNumber: mcm.SNMCM ?? '',
            label: mcm.ETIQUETAMCM ?? '',
            description: mcm.DSMCM ?? '',
            notes: mcm.OBS ?? '',
            ip: mcm.IP ?? '',
            status: { id: RegistryQueryService.number(mcm.STMCM), name: mcm.statusName ?? null },
            installedAt: mcm.DHINSTALACAO ?? null,
            activatedAt: mcm.DHATIVACAO ?? null,
            uninstalledAt: mcm.DHDESINSTALACAO ?? null,
            automaticApprove: Number(mcm.APROVACAOAUTOMATICA ?? 0) === 1,
            cahtaValidityMinutes: RegistryQueryService.number(mcm.CAHTAVALIDITYMIN),
            partner: RegistryQueryService.ref(mcm.IDPARCEIRO, mcm.partnerName),
            modality: RegistryQueryService.ref(mcm.IDMODALIDADE, mcm.modalityName),
            contractType: RegistryQueryService.ref(mcm.IDTIPOCONTRATO, mcm.contractTypeName),
            conciergeType: RegistryQueryService.ref(mcm.IDTIPOPORTARIA, mcm.conciergeTypeName),
            model: RegistryQueryService.ref(mcm.IDMODELOMCM, mcm.DSMODELOMCM),
            blockHandicap: Number(mcm.FLBLOCKCADEIRANTE ?? 0) === 1,
            protobuffer: RegistryQueryService.ref(mcm.PROTOBUFFER, mcm.protobufferName),
            broker: Number(mcm.ISBROKER_MODULOCKER ?? 0) === 1,
            tabletVersion: mcm.VERSAOTABLET ?? '',
            latitude: mcm.LAT ?? null,
            longitude: mcm.LON ?? null,
            deliverySettings: {
                deliverer: option(settingOf(LEGACY_DELIVERY_SETTING_KEYS.deliverer), LEGACY_DELIVERER_OPTIONS),
                sirenMode: option(settingOf(LEGACY_DELIVERY_SETTING_KEYS.sirenMode), LEGACY_SIREN_MODE_OPTIONS),
                regularDeliveryMode: option(
                    settingOf(LEGACY_DELIVERY_SETTING_KEYS.regularDeliveryMode),
                    LEGACY_REGULAR_DELIVERY_MODE_OPTIONS,
                ),
                viewQrCode: settingOf(LEGACY_DELIVERY_SETTING_KEYS.viewQrCode) === null
                    ? null
                    : Number(settingOf(LEGACY_DELIVERY_SETTING_KEYS.viewQrCode)) === 1,
            },
            condo: {
                id: mcm.uuidInstall ?? null,
                legacyId: RegistryQueryService.number(mcm.IDINSTALL),
                site: mcm.IDSITE ?? '',
                description: mcm.DSINSTALL ?? '',
                integrator: mcm.IDINTEGRADOR === null || mcm.IDINTEGRADOR === undefined ? null : {
                    id: Number(mcm.IDINTEGRADOR),
                    uuid: mcm.uuidIntegrador ?? null,
                    name: mcm.NMINTEGRADOR ?? '',
                },
            },
            owner: {
                legacyId: RegistryQueryService.number(mcm.IDOWNER),
                razaoSocial: mcm.RAZAOSOCIAL ?? '',
                cnpj: mcm.CNPJ ?? '',
            },
            address: {
                legacyId: RegistryQueryService.number(mcm.IDENDERECO),
                street: mcm.LOGRADOURO ?? '',
                number: mcm.NUMERO ?? '',
                complement: mcm.COMPLEMENTO ?? '',
                district: mcm.BAIRRO ?? '',
                zipCode: mcm.CEP ?? '',
                city: mcm.IDCIDADE === null || mcm.IDCIDADE === undefined ? null : {
                    id: Number(mcm.IDCIDADE),
                    name: mcm.DSCIDADE ?? '',
                    uf: mcm.UF ?? '',
                },
            },
            complementTypes: (complementTypes ?? []).map((row) => ({
                id: Number(row.IDTIPOCOMPLEMENTO),
                uuid: row.uuid,
                name: row.DSCOMPLEMENTO ?? '',
                order: RegistryQueryService.number(row.ORDEM),
            })),
            userGroup: group?.[0] ? {
                legacyId: Number(group[0].IDGRUPOUSUARIO),
                name: group[0].DSGRUPOUSUARIO ?? '',
                backoffice: group[0].idBackoffice === null || group[0].idBackoffice === undefined ? null : {
                    legacyId: Number(group[0].idBackoffice),
                    name: group[0].DSGRUPO ?? '',
                },
            } : null,
            modules: (modules ?? []).map((row) => ({
                legacyId: Number(row.IDMODULE),
                order: RegistryQueryService.number(row.NRORDER),
                description: row.DSMODULE ?? '',
                notes: row.OBS ?? '',
                serialNumber: row.SNMODULE ?? '',
                bridgeAddr: RegistryQueryService.number(row.BRIDGEADDR),
                template: RegistryQueryService.ref(row.IDTEMPLATEBOX, row.DSTEMPLATEBOX),
                logicalUnit: row.IDUNIDADELOGICA === null || row.IDUNIDADELOGICA === undefined ? null : {
                    legacyId: Number(row.IDUNIDADELOGICA),
                    uuid: row.uuidUnidadeLogica,
                    description: row.DSUNIDADE ?? '',
                    status: RegistryQueryService.number(row.STUNIDADELOGICA),
                    businessModel: RegistryQueryService.ref(row.IDMODELONEGOCIO, row.DSMODELONEGOCIO),
                },
                boxes: boxesOf(Number(row.IDMODULE)),
            })),
        };
    }

    /**
     * A subaba Última Comunicação (`uDM.dfm`, `qryNotifMCM`): as 5000 últimas
     * notificações do modulocker. A busca é a do form (`ufrmModulocker.pas`,
     * `btnUltimaComunicacaoClick`) — número da porta, descrição ou tag — e,
     * como lá, recorta essas 5000.
     */
    async notifications(uuid: string, search?: string): Promise<Array<Record<string, unknown>>> {

        const mcm = await this.findMcm(uuid);
        const params: unknown[] = [Number(mcm.IDMCM)];
        const term = String(search ?? '').trim();
        let filter = '1 = 1';

        if (term) {
            params.push(`%${term}%`, /^\d+$/.test(term) ? Number(term) : 0);
            filter = '( N.TAG = @2 OR N.DSNOTIFCODEEXT LIKE @1 OR N.DSNOTIFTAG LIKE @1 )';
        }

        const rows = await this.dataSource.query(`
            SELECT * FROM (
                SELECT TOP 5000 NM.IDNOTIFMCM, NM.DTCOMM, NG.DSNOTIFTAG, NC.DSNOTIFCODEEXT, B.TAG,
                       CAST(NM.OBJ AS VARCHAR(500)) OBJ
                FROM MLNOTIFMCM NM WITH(NOLOCK)
                    JOIN MLNOTIFTYPE NT WITH(NOLOCK) ON ( NM.TPNOTIF = NT.TPNOTIF )
                    JOIN MLNOTIFTAG NG WITH(NOLOCK) ON ( NM.TGNOTIF = NG.TGNOTIF )
                    JOIN MLNOTIFCODE NC WITH(NOLOCK) ON ( NM.CDNOTIF = NC.CDNOTIF )
                    LEFT JOIN MLBOX B WITH(NOLOCK) ON ( NM.IDBOX = B.IDBOX )
                WHERE NM.IDMCM = @0
                ORDER BY NM.IDNOTIFMCM DESC
            ) N
            WHERE ${filter}
            ORDER BY N.IDNOTIFMCM DESC
        `, params) ?? [];

        return rows.map((row) => ({
            legacyId: Number(row.IDNOTIFMCM),
            communicatedAt: row.DTCOMM ?? null,
            tag: row.DSNOTIFTAG ?? '',
            description: row.DSNOTIFCODEEXT ?? '',
            box: RegistryQueryService.number(row.TAG),
            payload: row.OBJ ?? null,
        }));
    }

    private async findMcm(uuid: string): Promise<Record<string, any>> {

        // O uuid vai cru para o parâmetro: convertido na consulta, ele tira o
        // seek do índice. Malformado, é modulocker que não existe.
        if (!UUID.test(String(uuid ?? '')))
            throw new RegistryModulockerNotFoundError('Modulocker não localizado');

        const [mcm] = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm, M.SNMCM, M.ETIQUETAMCM, M.DSMCM, M.OBS,
                   M.IP, M.STMCM, SM.NOME statusName, M.DHINSTALACAO, M.DHATIVACAO, M.DHDESINSTALACAO,
                   M.APROVACAOAUTOMATICA, M.CAHTAVALIDITYMIN, M.FLBLOCKCADEIRANTE, M.ISBROKER_MODULOCKER,
                   M.VERSAOTABLET, M.LAT, M.LON, M.PROTOBUFFER, SP.NOME protobufferName,
                   M.IDPARCEIRO, PA.DESCR partnerName, M.IDMODALIDADE, MO.DESCR modalityName,
                   M.IDTIPOCONTRATO, TC.DESCR contractTypeName, M.IDTIPOPORTARIA, TP.DESCR conciergeTypeName,
                   M.IDMODELOMCM, MM.DSMODELOMCM,
                   M.IDINSTALL, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall, I.IDSITE, I.DSINSTALL,
                   I.IDINTEGRADOR, LOWER(CONVERT(VARCHAR(36), INT.UUIDINTEGRADOR)) uuidIntegrador, INT.NMINTEGRADOR,
                   O.IDOWNER, O.RAZAOSOCIAL, O.CNPJ,
                   M.IDENDERECO, E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP, E.IDCIDADE, C.DSCIDADE, U.UF
            FROM MLMCM M WITH(NOLOCK)
                LEFT JOIN MLSTMCM SM WITH(NOLOCK) ON ( SM.IDSTMCM = M.STMCM )
                LEFT JOIN MLPARCEIRO PA WITH(NOLOCK) ON ( PA.IDPARCEIRO = M.IDPARCEIRO )
                LEFT JOIN MLMODALIDADE MO WITH(NOLOCK) ON ( MO.IDMODALIDADE = M.IDMODALIDADE )
                LEFT JOIN MLTIPOCONTRATO TC WITH(NOLOCK) ON ( TC.IDTIPOCONTRATO = M.IDTIPOCONTRATO )
                LEFT JOIN MLTIPOPORTARIA TP WITH(NOLOCK) ON ( TP.IDTIPOPORTARIA = M.IDTIPOPORTARIA )
                LEFT JOIN MLMODELOMCM MM WITH(NOLOCK) ON ( MM.IDMODELOMCM = M.IDMODELOMCM )
                LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
                LEFT JOIN MLINTEGRADOR INT WITH(NOLOCK) ON ( INT.IDINTEGRADOR = I.IDINTEGRADOR )
                LEFT JOIN MLSTPROTOBUFFER SP WITH(NOLOCK) ON ( SP.IDSTPROTOBUFFER = M.PROTOBUFFER )
                OUTER APPLY ( ${RegistryQueryService.groupOfMcm('M.IDMCM')} ) G
                LEFT JOIN MLOWNER O WITH(NOLOCK)
                    ON ( O.IDOWNER = CASE WHEN G.IDOWNER > 0 THEN G.IDOWNER ELSE I.IDOWNER END )
                LEFT JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                LEFT JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                LEFT JOIN MLUF U WITH(NOLOCK) ON ( U.IDUF = C.IDUF )
            WHERE M.UUIDMCM = @0
        `, [String(uuid)]) ?? [];

        if (!mcm) throw new RegistryModulockerNotFoundError('Modulocker não localizado');

        return mcm;
    }

    /**
     * O grupo de usuários do modulocker: o Delphi tem um por MCM, preso à
     * primeira unidade lógica, e é dele o owner que a ficha mostra
     * (`uDMModulocker.dfm`, `qryGrupo`).
     */
    static groupOfMcm(idMcm: string): string {
        return `
        SELECT TOP 1 GR.IDGRUPOUSUARIO, GR.DSGRUPOUSUARIO, GR.IDUNIDADELOGICA, GR.IDOWNER
        FROM MLMODULE MDG WITH(NOLOCK)
            JOIN MLUNIDADELOGICA ULG WITH(NOLOCK) ON ( ULG.IDMODULE = MDG.IDMODULE )
            JOIN MLGRUPOUSUARIO GR WITH(NOLOCK) ON ( GR.IDUNIDADELOGICA = ULG.IDUNIDADELOGICA )
        WHERE MDG.IDMCM = ${idMcm}
        ORDER BY ULG.IDUNIDADELOGICA, GR.IDGRUPOUSUARIO`;
    }

    private static boxView(box: Record<string, any>): Record<string, unknown> {

        const parameterId = RegistryQueryService.number(box.IDPARAMETRO);
        const flags = flagsDeIdParametro(parameterId ?? 1);

        return {
            legacyId: Number(box.IDBOX),
            tag: RegistryQueryService.number(box.TAG),
            number: RegistryQueryService.number(box.NUMERO),
            row: RegistryQueryService.number(box.LINHA),
            column: RegistryQueryService.number(box.COLUNA),
            situation: RegistryQueryService.number(box.SITUACAO),
            parameter: RegistryQueryService.ref(box.IDPARAMETRO, box.DSPARAMETRO),
            handicap: flags.isHandi,
            reserved: flags.isRegularReservable,
            thermal: flags.isThermal,
            size: {
                id: RegistryQueryService.number(box.IDTAMANHOBOX),
                name: box.DESCRICAO ?? '',
                height: RegistryQueryService.number(box.ALTURA),
                width: RegistryQueryService.number(box.LARGURA),
                depth: RegistryQueryService.number(box.PROFUNDIDADE),
            },
        };
    }

    private static ref(id: unknown, name: unknown): { id: number; name: string } | null {
        return id === null || id === undefined ? null : { id: Number(id), name: (name as string) ?? '' };
    }

    private static number(value: unknown): number | null {
        return value === null || value === undefined ? null : Number(value);
    }
}
