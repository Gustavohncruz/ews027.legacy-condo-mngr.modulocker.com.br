import { randomInt } from "crypto";
import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, EntityManager } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    LEGACY_BLOCK_WHATSAPP_KEY,
    LEGACY_CONTROLLER_BOX_TAG,
    LEGACY_DELIVERER_OPTIONS,
    LEGACY_DELIVERY_SETTING_KEYS,
    LEGACY_NEW_MCM_DEFAULTS,
    LEGACY_NEW_MCM_OPERATIONAL,
    LEGACY_OWNER_EMPTY_CNPJ,
    LEGACY_REGULAR_DELIVERY_MODE_OPTIONS,
    LEGACY_SIREN_MODE_OPTIONS,
    LEGACY_WHATSAPP_ALLOWED_INTEGRATORS,
} from "src/common/constants/legacy-registry.constants";
import { determinarIdParametro } from "src/common/helper/box.helper";
import { calcularSerial } from "src/common/helper/legacy-serial.helper";
import { idSiteDoDelphi, removeAcento } from "../condo/condo-legacy.service";
import { ModulockerDispatchStatusService } from "../condo-admin/modulocker-dispatch-status.service";
import { RegistryModulockerNotFoundError, RegistryQueryService } from "./registry-query.service";

/** O corpo não serve: valor fora do domínio, tamanho, referência que não existe. */
export class RegistryRefusedError extends Error {}

/** Colide com o que já existe: tipo de complemento repetido, site ou número de série de outro. */
export class RegistryConflictError extends Error {}

export interface RegistryOwnerChanges {
    razaoSocial?: string;
    cnpj?: string;
}

export interface RegistryAddressChanges {
    street?: string;
    number?: string;
    district?: string;
    zipCode?: string;
    cityId?: number;
}

export interface RegistryModulockerChanges {
    site?: string;
    condoDescription?: string;
    integratorId?: number | null;
    description?: string;
    statusId?: number;
    automaticApprove?: boolean;
    serialNumber?: string;
    ip?: string;
    cahtaValidityMinutes?: number;
    partnerId?: number;
    modalityId?: number;
    contractTypeId?: number;
    conciergeTypeId?: number;
    notes?: string;
    blockHandicap?: boolean;
    protobufferId?: number;
}

export interface RegistryDeliverySettings {
    deliverer?: number;
    sirenMode?: number;
    regularDeliveryMode?: number;
    viewQrCode?: boolean;
}

export interface RegistryBoxChange {
    tag: number;
    parameterId?: number;
    handicap?: boolean;
    reserved?: boolean;
    thermal?: boolean;
}

export interface RegistryNewModule {
    templateId: number;
    description?: string;
    notes?: string;
    order?: number;
}

export interface RegistryNewModulocker {
    razaoSocial: string;
    cnpj?: string;
    address: Required<RegistryAddressChanges>;
    site?: string;
    integratorId?: number;
    description?: string;
    cahtaValidityMinutes?: number;
    ip?: string;
    notes?: string;
    statusId?: number;
    automaticApprove?: boolean;
    partnerId?: number;
    modalityId?: number;
    contractTypeId?: number;
    conciergeTypeId?: number;
    blockHandicap?: boolean;
    protobufferId?: number;
    complementTypeIds?: number[];
    modules: RegistryNewModule[];
}

export type RegistryParameterKind = 'mcm' | 'operational';

interface McmRow {
    IDMCM: number;
    IDINSTALL: number | null;
    /** O owner do grupo de usuários do modulocker, ou o da instalação quando não há grupo. */
    IDOWNER: number | null;
    IDENDERECO: number | null;
    IP: string | null;
    DSMCM: string;
    DSINSTALL: string;
}

type Columns = Record<string, unknown>;

/**
 * A edição do cadastro legado com as regras do Salvar do MCMManut
 * (`ufrmModulocker.pas:443-821` e `uDMModulocker.pas`).
 *
 * Cada requisição é uma transação. O `UPDATE` leva **só as colunas enviadas**:
 * os gatilhos de `MLMCM` e `MLINSTALL` reagem a `IF UPDATE(coluna)`, que é
 * verdadeiro sempre que a coluna está no `SET`, mesmo com o mesmo valor.
 *
 * Como o form, toda gravação termina acertando o `BLOCK WHATSAPP` pelo
 * integrador do condomínio e, num modulocker com IP, pedindo ao equipamento
 * que releia a configuração (`ufrmModulocker.pas:774-801`): uma tarefa de
 * configuração na fila, na mesma transação.
 */
@Injectable()
export class RegistryCommandService {

    private static readonly NO_IP = '0.0.0.0';
    private static readonly TASK_NOTE = 'Manutenção do cadastro legado';
    private static readonly IPV4 = /^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$/;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly dispatch: ModulockerDispatchStatusService,
    ) { }

    /**
     * O Incluir e o Salvar do MCMManut numa transação só
     * (`ufrmModulocker.pas:399-426` e `443-821`, `uDMModulocker.pas`):
     * endereço, owner, instalação, modulocker, tipos de complemento, armários,
     * os parâmetros dos combos de entrega, grupos e o usuário automático.
     *
     * Ao menos um armário é exigido: sem unidade lógica, o form deixava o
     * grupo e o usuário automático soltos.
     *
     * @returns o `UUIDMCM` do modulocker criado.
     */
    async createModulocker(body: RegistryNewModulocker): Promise<string> {

        const razaoSocial = RegistryCommandService.required(body?.razaoSocial, 100, 'razaoSocial').toUpperCase();
        const dsInstall = removeAcento(razaoSocial);
        const description = removeAcento(
            RegistryCommandService.required(body.description ?? razaoSocial, 50, 'description').toUpperCase(),
        );
        const site = RegistryCommandService.required(body.site ?? idSiteDoDelphi(razaoSocial), 32, 'site').toUpperCase();
        const cnpj = String(body.cnpj ?? '').replace(/\D/g, '');
        const cahta = body.cahtaValidityMinutes ?? LEGACY_NEW_MCM_DEFAULTS.cahtaValidityMinutes;
        const ip = body.ip === undefined ? LEGACY_NEW_MCM_DEFAULTS.ip : String(body.ip).trim();
        const complementTypeIds = (body.complementTypeIds ?? []).map(Number);
        const address = {
            LOGRADOURO: RegistryCommandService.required(body.address?.street, 100, 'address.street'),
            NUMERO: RegistryCommandService.required(body.address?.number, 10, 'address.number'),
            BAIRRO: RegistryCommandService.required(body.address?.district, 40, 'address.district'),
            CEP: String(body.address?.zipCode ?? '').replace(/\D/g, ''),
            IDCIDADE: body.address?.cityId,
        };

        if (cnpj.length > 14) throw new RegistryRefusedError('cnpj aceita no máximo 14 dígitos');
        if (address.CEP.length !== 8) throw new RegistryRefusedError('address.zipCode precisa ter 8 dígitos');
        if (!Number.isInteger(cahta) || cahta <= 0)
            throw new RegistryRefusedError('cahtaValidityMinutes precisa ser um inteiro positivo');
        if (!RegistryCommandService.IPV4.test(ip)) throw new RegistryRefusedError('ip precisa ser um IPv4');
        if (new Set(complementTypeIds).size !== complementTypeIds.length)
            throw new RegistryRefusedError('complementTypeIds não pode repetir tipo');
        if (!Array.isArray(body.modules) || !body.modules.length)
            throw new RegistryRefusedError('Informe ao menos um armário');

        let uuid = '';

        await this.dataSource.transaction(async (tx) => {

            await RegistryCommandService.requireRow(tx, 'MLCIDADE', 'IDCIDADE', address.IDCIDADE, 'address.cityId');

            if (body.integratorId !== undefined)
                await RegistryCommandService.requireRow(tx, 'MLINTEGRADOR', 'IDINTEGRADOR', body.integratorId, 'integratorId');

            for (const id of complementTypeIds)
                await RegistryCommandService.requireRow(tx, 'MLTIPOCOMPLEMENTO', 'IDTIPOCOMPLEMENTO', id, 'complementTypeIds');

            const protobufferId = body.protobufferId ?? LEGACY_NEW_MCM_DEFAULTS.protobufferId;
            await RegistryCommandService.requireRow(tx, 'MLSTPROTOBUFFER', 'IDSTPROTOBUFFER', protobufferId, 'protobufferId');

            const refs = {
                STMCM: body.statusId ?? LEGACY_NEW_MCM_DEFAULTS.statusId,
                IDPARCEIRO: body.partnerId ?? LEGACY_NEW_MCM_DEFAULTS.partnerId,
                IDMODALIDADE: body.modalityId ?? LEGACY_NEW_MCM_DEFAULTS.modalityId,
                IDTIPOCONTRATO: body.contractTypeId ?? LEGACY_NEW_MCM_DEFAULTS.contractTypeId,
                IDTIPOPORTARIA: body.conciergeTypeId ?? LEGACY_NEW_MCM_DEFAULTS.conciergeTypeId,
            };

            for (const [field, table, key, value] of [
                ['statusId', 'MLSTMCM', 'IDSTMCM', refs.STMCM],
                ['partnerId', 'MLPARCEIRO', 'IDPARCEIRO', refs.IDPARCEIRO],
                ['modalityId', 'MLMODALIDADE', 'IDMODALIDADE', refs.IDMODALIDADE],
                ['contractTypeId', 'MLTIPOCONTRATO', 'IDTIPOCONTRATO', refs.IDTIPOCONTRATO],
                ['conciergeTypeId', 'MLTIPOPORTARIA', 'IDTIPOPORTARIA', refs.IDTIPOPORTARIA],
            ] as const)
                await RegistryCommandService.requireRow(tx, table, key, value, field);

            const [taken] = await tx.query(`SELECT 1 found FROM MLINSTALL WHERE IDSITE = @0`, [site]) ?? [];
            if (taken) throw new RegistryConflictError(`O site ${site} já é de outro condomínio`);

            // O endereço do modulocker e a cópia dele para o owner (`qryMCMEnderecoAfterApplyUpdates`).
            const insertAddress = async () => {
                const [row] = await tx.query(`
                    INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE ) OUTPUT INSERTED.IDENDERECO
                    VALUES ( @0, @1, @2, @3, @4 )
                `, [address.LOGRADOURO, address.NUMERO, address.BAIRRO, address.CEP, address.IDCIDADE]);
                return Number(row.IDENDERECO);
            };

            const idMcmAddress = await insertAddress();
            const idOwnerAddress = await insertAddress();

            // A razão social do owner é a descrição da instalação, e o CNPJ vazio
            // vira o padrão do form (`qryInstallAfterPost`).
            const ownerName = dsInstall.substring(0, 100);
            const [owner] = await tx.query(`
                INSERT INTO MLOWNER ( IDENDERECO, RAZAOSOCIAL, CNPJ ) OUTPUT INSERTED.IDOWNER VALUES ( @0, @1, @2 )
            `, [idOwnerAddress, ownerName, cnpj || LEGACY_OWNER_EMPTY_CNPJ]);
            const idOwner = Number(owner.IDOWNER);

            // `MLINSTALL` e `MLMCM` têm gatilho: `OUTPUT` sem `INTO` não é aceito.
            const [install] = await tx.query(`
                INSERT INTO MLINSTALL ( IDSITE, DSINSTALL, IDINTEGRADOR, IDOWNER ) VALUES ( @0, @1, @2, @3 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) id;
            `, [site, dsInstall, body.integratorId ?? null, idOwner]);
            const idInstall = Number(install.id);

            const [created] = await tx.query(`
                INSERT INTO MLMCM ( IDINSTALL, IDENDERECO, SNMCM, DSMCM, CONNID, CAHTAVALIDITYMIN, APROVACAOAUTOMATICA,
                                    STMCM, IDPARCEIRO, IDMODALIDADE, IDTIPOCONTRATO, IDTIPOPORTARIA, IP, OBS,
                                    IDTIPOREDE, FLBLOCKCADEIRANTE, ISBROKER_MODULOCKER, PROTOBUFFER )
                VALUES ( @0, @1, '-1', @2, @3, @4, @5, @6, @7, @8, @9, @10, @11, @12, @13, @14, @15, @16 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) id;
            `, [
                idInstall,
                idMcmAddress,
                description,
                LEGACY_NEW_MCM_DEFAULTS.connId,
                cahta,
                body.automaticApprove === undefined ? LEGACY_NEW_MCM_DEFAULTS.automaticApprove : (body.automaticApprove ? 1 : 0),
                refs.STMCM,
                refs.IDPARCEIRO,
                refs.IDMODALIDADE,
                refs.IDTIPOCONTRATO,
                refs.IDTIPOPORTARIA,
                ip,
                RegistryCommandService.text(body.notes, 200, 'notes'),
                LEGACY_NEW_MCM_DEFAULTS.networkTypeId,
                body.blockHandicap === undefined ? LEGACY_NEW_MCM_DEFAULTS.blockHandicap : (body.blockHandicap ? 1 : 0),
                LEGACY_NEW_MCM_DEFAULTS.broker,
                protobufferId,
            ]);
            const idMcm = Number(created.id);

            // O form calcula o serial com `MAX(IDMCM) + 1` antes de gravar; aqui
            // é o `IDMCM` que o banco deu, que é o que o serial carrega.
            const { serial, etiqueta } = calcularSerial(idMcm);
            await tx.query(`UPDATE MLMCM SET SNMCM = @0, ETIQUETAMCM = @1 WHERE IDMCM = @2`, [serial, etiqueta, idMcm]);

            const mcm: McmRow = {
                IDMCM: idMcm, IDINSTALL: idInstall, IDOWNER: idOwner, IDENDERECO: idMcmAddress, IP: ip,
                DSMCM: description, DSINSTALL: dsInstall,
            };

            for (const [index, typeId] of complementTypeIds.entries())
                await tx.query(`
                    INSERT INTO MLMCM_MLTIPOCOMPLEMENTO ( IDTIPOCOMPLEMENTO, IDMCM, ORDEM ) VALUES ( @0, @1, @2 )
                `, [typeId, idMcm, index + 1]);

            for (const module of body.modules)
                await this.insertModule(tx, mcm, module);

            await RegistryCommandService.upsertMcmParameter(tx, idMcm, LEGACY_DELIVERY_SETTING_KEYS.viewQrCode, '1');

            for (const [key, value] of Object.entries(LEGACY_NEW_MCM_OPERATIONAL))
                await tx.query(`
                    INSERT INTO MLPARAMETROOPERACIONAL ( CHAVE, IDMCM, VALOR ) VALUES ( @0, @1, @2 )
                `, [key, idMcm, value]);

            const groups = await this.ensureGroups(tx, mcm, RegistryCommandService.groupName(ownerName, description));

            await this.insertAutomaticUser(tx, mcm, groups.idGroup);

            await this.applyBlockWhatsapp(tx, idMcm);

            if (ip !== RegistryCommandService.NO_IP)
                await this.dispatch.enqueue(tx, 'config', { idMcm }, RegistryCommandService.TASK_NOTE);

            const [row] = await tx.query(`SELECT LOWER(CONVERT(VARCHAR(36), UUIDMCM)) uuid FROM MLMCM WHERE IDMCM = @0`, [idMcm]);
            uuid = row.uuid;
        });

        return uuid;
    }

    /** Razão social em maiúsculas e o CNPJ só com os dígitos, no owner do grupo do modulocker. */
    async updateOwner(uuid: string, changes: RegistryOwnerChanges): Promise<void> {

        await this.write(uuid, async (tx, mcm) => {

            const columns: Columns = {};

            if (changes?.razaoSocial !== undefined)
                columns.RAZAOSOCIAL = RegistryCommandService.text(changes.razaoSocial, 100, 'razaoSocial').toUpperCase();

            if (changes?.cnpj !== undefined) {
                const cnpj = String(changes.cnpj ?? '').replace(/\D/g, '');
                if (!cnpj || cnpj.length > 14)
                    throw new RegistryRefusedError('cnpj precisa ter de 1 a 14 dígitos');
                columns.CNPJ = cnpj;
            }

            if (!mcm.IDOWNER) throw new RegistryRefusedError('O condomínio do modulocker não tem owner');

            await RegistryCommandService.update(tx, 'MLOWNER', 'IDOWNER', mcm.IDOWNER, columns);
        });
    }

    /**
     * O quadro Endereço: é o endereço do **modulocker** que o form edita.
     * Modulocker sem endereço ganha um, e aí a cidade é obrigatória.
     *
     * Como o Salvar, o endereço gravado é copiado para o do owner
     * (`qryMCMEnderecoAfterApplyUpdates`) e para o de todos os moradores do
     * modulocker (`ufrmModulocker.pas:749-772`).
     */
    async updateAddress(uuid: string, changes: RegistryAddressChanges): Promise<void> {

        await this.write(uuid, async (tx, mcm) => {

            const columns: Columns = {};

            if (changes?.street !== undefined) columns.LOGRADOURO = RegistryCommandService.required(changes.street, 100, 'street');
            if (changes?.number !== undefined) columns.NUMERO = RegistryCommandService.required(changes.number, 10, 'number');
            if (changes?.district !== undefined) columns.BAIRRO = RegistryCommandService.required(changes.district, 40, 'district');

            if (changes?.zipCode !== undefined) {
                const zip = String(changes.zipCode ?? '').replace(/\D/g, '');
                if (zip.length !== 8) throw new RegistryRefusedError('zipCode precisa ter 8 dígitos');
                columns.CEP = zip;
            }

            if (changes?.cityId !== undefined) {
                await RegistryCommandService.requireRow(tx, 'MLCIDADE', 'IDCIDADE', changes.cityId, 'cityId');
                columns.IDCIDADE = changes.cityId;
            }

            if (!Object.keys(columns).length) return;

            let idAddress = mcm.IDENDERECO;

            if (idAddress) {
                await RegistryCommandService.update(tx, 'MLENDERECO', 'IDENDERECO', idAddress, columns);
            } else {

                if (columns.IDCIDADE === undefined)
                    throw new RegistryRefusedError('O modulocker não tem endereço: informe ao menos a cidade');

                const names = Object.keys(columns);
                const [created] = await tx.query(`
                    INSERT INTO MLENDERECO ( ${names.join(', ')} ) OUTPUT INSERTED.IDENDERECO
                    VALUES ( ${names.map((_, index) => `@${index}`).join(', ')} )
                `, names.map((name) => columns[name]));

                idAddress = Number(created.IDENDERECO);
                await tx.query(`UPDATE MLMCM SET IDENDERECO = @0 WHERE IDMCM = @1`, [idAddress, mcm.IDMCM]);
            }

            await this.copyAddressToOwner(tx, mcm, idAddress);

            await tx.query(`
                UPDATE EN SET EN.LOGRADOURO = SRC.LOGRADOURO, EN.NUMERO = SRC.NUMERO, EN.BAIRRO = SRC.BAIRRO,
                              EN.CEP = SRC.CEP, EN.IDCIDADE = SRC.IDCIDADE
                FROM MLENDERECO EN
                    JOIN MLENDERECO SRC ON ( SRC.IDENDERECO = @1 )
                WHERE EN.IDENDERECO IN (
                    SELECT USEN.IDENDERECO
                    FROM MLGRUPOUSUARIO_MLUSUARIO GRUS
                        JOIN MLGRUPOUSUARIO GU ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                        JOIN MLUNIDADELOGICA UL ON ( GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                        JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
                        JOIN MLUSUARIO_MLENDERECO USEN ON ( USEN.IDUSUARIO = GRUS.IDUSUARIO AND USEN.IDMCM = MD.IDMCM )
                    WHERE MD.IDMCM = @0
                )
            `, [mcm.IDMCM, idAddress]);
        });
    }

    /** O owner recebe uma cópia do endereço do modulocker; sem endereço, ganha um. */
    private async copyAddressToOwner(tx: EntityManager, mcm: McmRow, idAddress: number): Promise<void> {

        if (!mcm.IDOWNER) return;

        const [owner] = await tx.query(`SELECT IDENDERECO FROM MLOWNER WHERE IDOWNER = @0`, [mcm.IDOWNER]) ?? [];

        if (!owner) return;

        if (Number(owner.IDENDERECO) > 0) {
            await tx.query(`
                UPDATE O SET O.LOGRADOURO = SRC.LOGRADOURO, O.NUMERO = SRC.NUMERO, O.BAIRRO = SRC.BAIRRO,
                             O.CEP = SRC.CEP, O.IDCIDADE = SRC.IDCIDADE
                FROM MLENDERECO O
                    JOIN MLENDERECO SRC ON ( SRC.IDENDERECO = @1 )
                WHERE O.IDENDERECO = @0
            `, [Number(owner.IDENDERECO), idAddress]);
            return;
        }

        const [created] = await tx.query(`
            INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE ) OUTPUT INSERTED.IDENDERECO
            SELECT LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE FROM MLENDERECO WHERE IDENDERECO = @0
        `, [idAddress]);

        await tx.query(`UPDATE MLOWNER SET IDENDERECO = @0 WHERE IDOWNER = @1`, [Number(created.IDENDERECO), mcm.IDOWNER]);
    }

    /** Incluir tipo de complemento: entra no fim e não repete (`ufrmModulocker.pas:1933-1978`). */
    async addComplementType(uuid: string, typeId: number): Promise<void> {

        await this.write(uuid, async (tx, mcm) => {

            await RegistryCommandService.requireRow(tx, 'MLTIPOCOMPLEMENTO', 'IDTIPOCOMPLEMENTO', typeId, 'typeId');

            if (await this.hasComplementType(tx, mcm, typeId))
                throw new RegistryConflictError('Tipo de complemento já cadastrado');

            await tx.query(`
                INSERT INTO MLMCM_MLTIPOCOMPLEMENTO ( IDTIPOCOMPLEMENTO, IDMCM, ORDEM )
                SELECT @0, @1, ISNULL(MAX(ORDEM), 0) + 1 FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @1
            `, [typeId, mcm.IDMCM]);
        });
    }

    /** Editar tipo de complemento: troca o tipo e mantém a ordem (`ufrmModulocker.pas:1845-1849`). */
    async replaceComplementType(uuid: string, typeId: number, newTypeId: number): Promise<void> {

        await this.write(uuid, async (tx, mcm) => {

            if (!(await this.hasComplementType(tx, mcm, typeId)))
                throw new RegistryModulockerNotFoundError('Tipo de complemento não está no modulocker');

            await RegistryCommandService.requireRow(tx, 'MLTIPOCOMPLEMENTO', 'IDTIPOCOMPLEMENTO', newTypeId, 'newTypeId');

            if (newTypeId !== typeId && await this.hasComplementType(tx, mcm, newTypeId))
                throw new RegistryConflictError('Tipo de complemento já cadastrado');

            await tx.query(`
                UPDATE MLMCM_MLTIPOCOMPLEMENTO SET IDTIPOCOMPLEMENTO = @0 WHERE IDMCM = @1 AND IDTIPOCOMPLEMENTO = @2
            `, [newTypeId, mcm.IDMCM, typeId]);
        });
    }

    /**
     * Excluir tipo de complemento: os que vinham depois sobem uma posição
     * (`ufrmModulocker.pas:1851-1890`).
     */
    async deleteComplementType(uuid: string, typeId: number): Promise<void> {

        await this.write(uuid, async (tx, mcm) => {

            const [current] = await tx.query(`
                SELECT ORDEM FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @0 AND IDTIPOCOMPLEMENTO = @1
            `, [mcm.IDMCM, Number(typeId)]) ?? [];

            if (!current) throw new RegistryModulockerNotFoundError('Tipo de complemento não está no modulocker');

            await tx.query(`
                DELETE FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @0 AND IDTIPOCOMPLEMENTO = @1
            `, [mcm.IDMCM, Number(typeId)]);

            await tx.query(`
                UPDATE MLMCM_MLTIPOCOMPLEMENTO SET ORDEM = ORDEM - 1 WHERE IDMCM = @0 AND ORDEM > @1
            `, [mcm.IDMCM, Number(current.ORDEM)]);
        });
    }

    /**
     * A ordem dos tipos, que no form só se mudava digitando a `ORDEM` na grade.
     * A lista tem de ser exatamente os tipos do modulocker.
     */
    async reorderComplementTypes(uuid: string, typeIds: number[]): Promise<void> {

        await this.write(uuid, async (tx, mcm) => {

            const current: number[] = (await tx.query(`
                SELECT IDTIPOCOMPLEMENTO FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @0
            `, [mcm.IDMCM]) ?? []).map((row) => Number(row.IDTIPOCOMPLEMENTO));

            const wanted = (typeIds ?? []).map(Number);
            const same = wanted.length === current.length
                && new Set(wanted).size === wanted.length
                && wanted.every((id) => current.includes(id));

            if (!same)
                throw new RegistryRefusedError(`typeIds precisa ter exatamente os tipos do modulocker: ${current.join(', ')}`);

            for (const [index, id] of wanted.entries())
                await tx.query(`
                    UPDATE MLMCM_MLTIPOCOMPLEMENTO SET ORDEM = @0 WHERE IDMCM = @1 AND IDTIPOCOMPLEMENTO = @2
                `, [index + 1, mcm.IDMCM, id]);
        });
    }

    /**
     * Os campos do painel (`ufrmModulocker.dfm`, `tsManutencao`). Mexer na
     * instalação leva a descrição dela para a razão social do owner, e o CNPJ
     * vazio vira o padrão do form (`qryInstallAfterPost`).
     */
    async updateModulocker(uuid: string, changes: RegistryModulockerChanges): Promise<void> {

        await this.write(uuid, async (tx, mcm) => {

            const install: Columns = {};
            const columns: Columns = {};

            if (changes?.site !== undefined) {
                const site = RegistryCommandService.required(changes.site, 32, 'site').toUpperCase();
                const [taken] = await tx.query(`
                    SELECT 1 found FROM MLINSTALL WHERE IDSITE = @0 AND IDINSTALL <> @1
                `, [site, mcm.IDINSTALL ?? -1]) ?? [];
                if (taken) throw new RegistryConflictError(`O site ${site} já é de outro condomínio`);
                install.IDSITE = site;
            }

            if (changes?.condoDescription !== undefined)
                install.DSINSTALL = RegistryCommandService.required(changes.condoDescription, 150, 'condoDescription').toUpperCase();

            if (changes?.integratorId !== undefined) {
                if (changes.integratorId !== null)
                    await RegistryCommandService.requireRow(tx, 'MLINTEGRADOR', 'IDINTEGRADOR', changes.integratorId, 'integratorId');
                install.IDINTEGRADOR = changes.integratorId;
            }

            let description: string | undefined;

            if (changes?.description !== undefined) {
                description = removeAcento(RegistryCommandService.required(changes.description, 50, 'description').toUpperCase());
                columns.DSMCM = description;
            }

            if (changes?.statusId !== undefined) {
                await RegistryCommandService.requireRow(tx, 'MLSTMCM', 'IDSTMCM', changes.statusId, 'statusId');
                columns.STMCM = changes.statusId;
            }

            if (changes?.automaticApprove !== undefined) columns.APROVACAOAUTOMATICA = changes.automaticApprove ? 1 : 0;
            if (changes?.blockHandicap !== undefined) columns.FLBLOCKCADEIRANTE = changes.blockHandicap ? 1 : 0;
            if (changes?.notes !== undefined) columns.OBS = RegistryCommandService.text(changes.notes, 200, 'notes');

            if (changes?.serialNumber !== undefined) {
                const serial = RegistryCommandService.required(changes.serialNumber, 32, 'serialNumber').toUpperCase();
                const [taken] = await tx.query(`
                    SELECT 1 found FROM MLMCM WHERE SNMCM = @0 AND IDMCM <> @1
                `, [serial, mcm.IDMCM]) ?? [];
                if (taken) throw new RegistryConflictError(`O número de série ${serial} já é de outro modulocker`);
                columns.SNMCM = serial;
            }

            if (changes?.ip !== undefined) {
                const ip = String(changes.ip ?? '').trim();
                if (!RegistryCommandService.IPV4.test(ip)) throw new RegistryRefusedError('ip precisa ser um IPv4');
                columns.IP = ip;
            }

            if (changes?.cahtaValidityMinutes !== undefined) {
                if (!Number.isInteger(changes.cahtaValidityMinutes) || changes.cahtaValidityMinutes <= 0)
                    throw new RegistryRefusedError('cahtaValidityMinutes precisa ser um inteiro positivo');
                columns.CAHTAVALIDITYMIN = changes.cahtaValidityMinutes;
            }

            if (changes?.protobufferId !== undefined) {
                await RegistryCommandService.requireRow(tx, 'MLSTPROTOBUFFER', 'IDSTPROTOBUFFER', changes.protobufferId, 'protobufferId');
                columns.PROTOBUFFER = changes.protobufferId;
            }

            for (const [field, table, key, column] of [
                ['partnerId', 'MLPARCEIRO', 'IDPARCEIRO', 'IDPARCEIRO'],
                ['modalityId', 'MLMODALIDADE', 'IDMODALIDADE', 'IDMODALIDADE'],
                ['contractTypeId', 'MLTIPOCONTRATO', 'IDTIPOCONTRATO', 'IDTIPOCONTRATO'],
                ['conciergeTypeId', 'MLTIPOPORTARIA', 'IDTIPOPORTARIA', 'IDTIPOPORTARIA'],
            ] as const) {
                if (changes?.[field] === undefined) continue;
                await RegistryCommandService.requireRow(tx, table, key, changes[field], field);
                columns[column] = changes[field];
            }

            if (Object.keys(install).length) {
                if (!mcm.IDINSTALL) throw new RegistryRefusedError('O modulocker não está em nenhum condomínio');
                await RegistryCommandService.update(tx, 'MLINSTALL', 'IDINSTALL', mcm.IDINSTALL, install);

                if (install.DSINSTALL !== undefined) mcm.DSINSTALL = install.DSINSTALL as string;

                if (mcm.IDOWNER)
                    await tx.query(`
                        UPDATE MLOWNER SET RAZAOSOCIAL = LEFT(@0, 100),
                                           CNPJ = CASE WHEN ISNULL(CNPJ, '') = '' THEN @1 ELSE CNPJ END
                        WHERE IDOWNER = @2
                    `, [mcm.DSINSTALL, LEGACY_OWNER_EMPTY_CNPJ, mcm.IDOWNER]);
            }

            await RegistryCommandService.update(tx, 'MLMCM', 'IDMCM', mcm.IDMCM, columns);

            if (description !== undefined) {
                mcm.DSMCM = description;
                await this.propagateDescription(tx, mcm);
            }

            if (columns.IP !== undefined) mcm.IP = columns.IP as string;
        });
    }

    /**
     * Os combos da ficha: modo de entrega, sirene, tipo de entrega e QR Code.
     * No form, chave que o modulocker ainda não tinha não era gravada; aqui ela
     * é criada.
     */
    async updateDeliverySettings(uuid: string, settings: RegistryDeliverySettings): Promise<void> {

        await this.write(uuid, async (tx, mcm) => {

            const operational: Array<[string, number | undefined, Record<string, string>, string]> = [
                [LEGACY_DELIVERY_SETTING_KEYS.deliverer, settings?.deliverer, LEGACY_DELIVERER_OPTIONS, 'deliverer'],
                [LEGACY_DELIVERY_SETTING_KEYS.sirenMode, settings?.sirenMode, LEGACY_SIREN_MODE_OPTIONS, 'sirenMode'],
                [
                    LEGACY_DELIVERY_SETTING_KEYS.regularDeliveryMode,
                    settings?.regularDeliveryMode,
                    LEGACY_REGULAR_DELIVERY_MODE_OPTIONS,
                    'regularDeliveryMode',
                ],
            ];

            for (const [key, value, options, field] of operational) {

                if (value === undefined) continue;

                if (!(String(value) in options))
                    throw new RegistryRefusedError(`${field} não aceita ${value}. Valores: ${Object.keys(options).join(', ')}`);

                await tx.query(`
                    IF EXISTS ( SELECT 1 FROM MLPARAMETROOPERACIONAL WHERE IDMCM = @0 AND CHAVE = @1 )
                        UPDATE MLPARAMETROOPERACIONAL SET VALOR = @2 WHERE IDMCM = @0 AND CHAVE = @1
                    ELSE
                        INSERT INTO MLPARAMETROOPERACIONAL ( CHAVE, IDMCM, VALOR ) VALUES ( @1, @0, @2 )
                `, [mcm.IDMCM, key, String(value)]);
            }

            if (settings?.viewQrCode !== undefined)
                await RegistryCommandService.upsertMcmParameter(
                    tx, mcm.IDMCM, LEGACY_DELIVERY_SETTING_KEYS.viewQrCode, settings.viewQrCode ? '1' : '0',
                );
        });
    }

    /** As colunas editáveis da grade de armários: descrição e endereço do bridge. */
    async updateModule(uuid: string, moduleId: number, changes: { description?: string; bridgeAddr?: number }): Promise<void> {

        await this.write(uuid, async (tx, mcm) => {

            const [module] = await tx.query(`
                SELECT IDMODULE FROM MLMODULE WHERE IDMODULE = @0 AND IDMCM = @1
            `, [Number(moduleId), mcm.IDMCM]) ?? [];

            if (!module) throw new RegistryModulockerNotFoundError('Armário não está no modulocker');

            const columns: Columns = {};

            if (changes?.description !== undefined)
                columns.DSMODULE = RegistryCommandService.text(changes.description, 50, 'description').toUpperCase();

            if (changes?.bridgeAddr !== undefined) {
                if (!Number.isInteger(changes.bridgeAddr) || changes.bridgeAddr < 1 || changes.bridgeAddr > 255)
                    throw new RegistryRefusedError('bridgeAddr precisa ser um inteiro de 1 a 255');
                columns.BRIDGEADDR = changes.bridgeAddr;
            }

            await RegistryCommandService.update(tx, 'MLMODULE', 'IDMODULE', Number(moduleId), columns);
        });
    }

    /**
     * O "Incluir módulo" do `TfrmModule` (`uFrmModule.pas:173-296`): o armário
     * do modelo escolhido, com o nome do modelo, a unidade lógica dele e uma
     * porta por detalhe do modelo. Só o módulo novo é gravado, como o form
     * (`uDMModulocker.pas:658-719`).
     *
     * @returns o `IDMODULE` criado.
     */
    async addModule(uuid: string, module: RegistryNewModule): Promise<number> {

        let idModule = 0;

        await this.write(uuid, async (tx, mcm) => {

            idModule = await this.insertModule(tx, mcm, module);

            const [owner] = mcm.IDOWNER
                ? await tx.query(`SELECT RAZAOSOCIAL FROM MLOWNER WHERE IDOWNER = @0`, [mcm.IDOWNER]) ?? []
                : [];

            const groups = await this.ensureGroups(tx, mcm, RegistryCommandService.groupName(owner?.RAZAOSOCIAL ?? '', mcm.DSMCM));

            // O armário que cria o grupo cria também o usuário automático (`ufrmModulocker.pas:1910-1917`).
            if (groups.created) await this.insertAutomaticUser(tx, mcm, groups.idGroup);
        });

        return idModule;
    }

    /** O armário, a unidade lógica dele com o owner e as portas do modelo (`uFrmModule.pas:173-296`). */
    private async insertModule(tx: EntityManager, mcm: McmRow, module: RegistryNewModule): Promise<number> {

        await RegistryCommandService.requireRow(tx, 'MLTEMPLATEBOX', 'IDTEMPLATEBOX', module?.templateId, 'templateId');

        const [template] = await tx.query(`SELECT DSTEMPLATEBOX FROM MLTEMPLATEBOX WHERE IDTEMPLATEBOX = @0`, [module.templateId]);

        // A ordem das portas do modelo é a da numeração das TAGs (`uDM.dfm`, `qryTemplateBoxDetail`).
        const details = await tx.query(`
            SELECT IDTEMPLATEBOXDETAIL, IDTAMANHOBOX, ORDEM, LINHA, COLUNA, CHANNEL
            FROM MLTEMPLATEBOXDETAIL WHERE IDTEMPLATEBOX = @0
            ORDER BY COLUNA, LINHA
        `, [module.templateId]) ?? [];

        if (!details.length) throw new RegistryRefusedError(`O modelo ${module.templateId} não tem portas`);

        const [count] = await tx.query(`SELECT COUNT(*) modules FROM MLMODULE WHERE IDMCM = @0`, [mcm.IDMCM]);

        const order = module.order ?? Number(count.modules) + 1;

        if (!Number.isInteger(order) || order < 1 || order > 255)
            throw new RegistryRefusedError('order precisa ser um inteiro de 1 a 255');

        // `MAX` do varchar compara como texto; o form lia o maior número.
        const [serial] = await tx.query(`
            SELECT ISNULL(MAX(TRY_CAST(SNMODULE AS INT)), 0) + 1 next FROM MLMODULE
        `);

        const [created] = await tx.query(`
            INSERT INTO MLMODULE ( IDMCM, NRORDER, DSMODULE, OBS, SNMODULE, IDTEMPLATEBOX, BRIDGEADDR )
            OUTPUT INSERTED.IDMODULE
            VALUES ( @0, @1, @2, @3, @4, @5, @1 )
        `, [
            mcm.IDMCM,
            order,
            RegistryCommandService.text(module.description ?? template.DSTEMPLATEBOX, 50, 'description').toUpperCase(),
            RegistryCommandService.text(module.notes, 200, 'notes').toUpperCase(),
            String(serial.next),
            module.templateId,
        ]);

        const idModule = Number(created.IDMODULE);

        const [unit] = await tx.query(`
            INSERT INTO MLUNIDADELOGICA ( IDMODELONEGOCIO, IDMODULE, DSUNIDADE, STUNIDADELOGICA )
            OUTPUT INSERTED.IDUNIDADELOGICA
            VALUES ( 1, @0, @1, 0 )
        `, [idModule, mcm.DSMCM]);

        const idUnit = Number(unit.IDUNIDADELOGICA);

        if (mcm.IDOWNER)
            await tx.query(`
                INSERT INTO MLOWNER_MLUNIDADELOGICA ( IDUNIDADELOGICA, IDOWNER ) VALUES ( @0, @1 )
            `, [idUnit, mcm.IDOWNER]);

        const [lastTag] = await tx.query(`
            SELECT ISNULL(MAX(B.TAG), 0) tag
            FROM MLBOX B
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE MD.IDMCM = @0 AND B.TAG <> @1
        `, [mcm.IDMCM, LEGACY_CONTROLLER_BOX_TAG]);

        let tag = Number(lastTag.tag) + 1;

        for (const detail of details) {

            const controller = Number(detail.CHANNEL) === LEGACY_CONTROLLER_BOX_TAG;

            await tx.query(`
                INSERT INTO MLBOX ( IDPARAMETRO, IDUNIDADELOGICA, IDTAMANHOBOX, LINHA, COLUNA, NUMERO, IDTEMPLATEBOXDETAIL, TAG )
                VALUES ( 1, @0, @1, @2, @3, @4, @5, @6 )
            `, [
                idUnit,
                detail.IDTAMANHOBOX,
                detail.LINHA,
                detail.COLUNA,
                detail.ORDEM,
                detail.IDTEMPLATEBOXDETAIL,
                controller ? LEGACY_CONTROLLER_BOX_TAG : tag++,
            ]);
        }

        return idModule;
    }

    /**
     * O parâmetro das portas — cadeirante, reservado, térmico —, uma ou várias.
     * Vem o `parameterId` do catálogo ou as flags, traduzidas como o legado as
     * codifica. A controladora não tem parâmetro.
     */
    async updateBoxes(uuid: string, boxes: RegistryBoxChange[]): Promise<void> {

        if (!Array.isArray(boxes) || boxes.length === 0)
            throw new RegistryRefusedError('Informe ao menos uma porta');

        await this.write(uuid, async (tx, mcm) => {

            for (const box of boxes) {

                const tag = Number(box?.tag);

                if (tag === LEGACY_CONTROLLER_BOX_TAG)
                    throw new RegistryRefusedError('A porta controladora não tem parâmetro');

                const parameterId = box?.parameterId !== undefined
                    ? Number(box.parameterId)
                    : determinarIdParametro(!!box?.thermal, !!box?.handicap, !!box?.reserved);

                await RegistryCommandService.requireRow(tx, 'MLPARAMETRO', 'IDPARAMETRO', parameterId, 'parameterId');

                const updated = await tx.query(`
                    UPDATE B SET B.IDPARAMETRO = @0
                    OUTPUT INSERTED.IDBOX
                    FROM MLBOX B
                        JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                        JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
                    WHERE MD.IDMCM = @1 AND B.TAG = @2
                `, [parameterId, mcm.IDMCM, tag]) ?? [];

                if (!updated.length) throw new RegistryModulockerNotFoundError(`A porta ${tag} não está no modulocker`);
            }
        });
    }

    /** As grades de parâmetros: `MLMCMPARAMETER` e `MLPARAMETROOPERACIONAL`. */
    async listParameters(uuid: string, kind: RegistryParameterKind): Promise<Array<{ key: string; value: string }>> {

        const mcm = await this.mcmOf(this.dataSource.manager, uuid);
        const { table } = RegistryCommandService.parameterTable(kind);

        const rows = await this.dataSource.query(`
            SELECT CHAVE, VALOR FROM ${table} WITH(NOLOCK) WHERE IDMCM = @0 ORDER BY CHAVE
        `, [mcm.IDMCM]) ?? [];

        return rows.map((row) => ({ key: row.CHAVE, value: row.VALOR ?? '' }));
    }

    /** Como na grade do form, só o valor muda: a chave tem de existir no modulocker. */
    async updateParameter(uuid: string, kind: RegistryParameterKind, key: string, value: string): Promise<void> {

        const { table, size } = RegistryCommandService.parameterTable(kind);
        const text = RegistryCommandService.text(value, size, 'value');

        await this.write(uuid, async (tx, mcm) => {

            const [existing] = await tx.query(`
                SELECT 1 found FROM ${table} WHERE IDMCM = @0 AND CHAVE = @1
            `, [mcm.IDMCM, String(key ?? '')]) ?? [];

            if (!existing) throw new RegistryModulockerNotFoundError(`O parâmetro ${key} não está no modulocker`);

            await tx.query(`
                UPDATE ${table} SET VALOR = @0 WHERE IDMCM = @1 AND CHAVE = @2
            `, [text, mcm.IDMCM, String(key ?? '')]);
        });
    }

    private async write(uuid: string, work: (tx: EntityManager, mcm: McmRow) => Promise<void>): Promise<void> {

        await this.dataSource.transaction(async (tx) => {

            const mcm = await this.mcmOf(tx, uuid);

            await work(tx, mcm);

            await this.applyBlockWhatsapp(tx, mcm.IDMCM);

            const ip = String(mcm.IP ?? '').trim();

            if (ip && ip !== RegistryCommandService.NO_IP)
                await this.dispatch.enqueue(tx, 'config', { idMcm: mcm.IDMCM }, RegistryCommandService.TASK_NOTE);
        });
    }

    private async mcmOf(tx: EntityManager, uuid: string): Promise<McmRow> {

        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(uuid ?? '')))
            throw new RegistryModulockerNotFoundError('Modulocker não localizado');

        // O form edita o owner do grupo de usuários (`pgcModulockerChange`).
        const [mcm] = await tx.query(`
            SELECT M.IDMCM, M.IDINSTALL, M.IDENDERECO, M.IP, M.DSMCM, I.DSINSTALL,
                   CASE WHEN G.IDOWNER > 0 THEN G.IDOWNER ELSE I.IDOWNER END IDOWNER
            FROM MLMCM M
                LEFT JOIN MLINSTALL I ON ( I.IDINSTALL = M.IDINSTALL )
                OUTER APPLY ( ${RegistryQueryService.groupOfMcm('M.IDMCM')} ) G
            WHERE M.UUIDMCM = @0
        `, [String(uuid)]) ?? [];

        if (!mcm) throw new RegistryModulockerNotFoundError('Modulocker não localizado');

        return {
            IDMCM: Number(mcm.IDMCM),
            IDINSTALL: mcm.IDINSTALL === null ? null : Number(mcm.IDINSTALL),
            IDOWNER: mcm.IDOWNER === null ? null : Number(mcm.IDOWNER),
            IDENDERECO: mcm.IDENDERECO === null ? null : Number(mcm.IDENDERECO),
            IP: mcm.IP,
            DSMCM: mcm.DSMCM ?? '',
            DSINSTALL: mcm.DSINSTALL ?? '',
        };
    }

    /**
     * A descrição do modulocker vai para as unidades lógicas como
     * "instalação : modulocker", sem acento (`ufrmModulocker.pas:1001-1027`).
     * Os grupos ficam como estão.
     */
    private async propagateDescription(tx: EntityManager, mcm: McmRow): Promise<void> {

        const name = `${removeAcento(mcm.DSINSTALL)} : ${removeAcento(mcm.DSMCM)}`.substring(0, 50);

        await tx.query(`
            UPDATE MLUNIDADELOGICA SET DSUNIDADE = @0
            WHERE IDUNIDADELOGICA IN (
                SELECT UL.IDUNIDADELOGICA FROM MLUNIDADELOGICA UL
                    JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
                WHERE MD.IDMCM = @1
            )
        `, [name, mcm.IDMCM]);
    }

    /** O nome dos grupos do modulocker: "razão social : modulocker" (`qryUnidadeLogicaAfterApplyUpdates`). */
    private static groupName(razaoSocial: string, description: string): string {
        return `${razaoSocial} : ${description}`.substring(0, 50);
    }

    /**
     * `BLOCK WHATSAPP` ligado quando o condomínio tem integrador, menos os que
     * o form libera, e só na chave que o modulocker já tem (`ufrmModulocker.pas:774-784`).
     */
    private async applyBlockWhatsapp(tx: EntityManager, idMcm: number): Promise<void> {

        const [install] = await tx.query(`
            SELECT I.IDINTEGRADOR FROM MLMCM M LEFT JOIN MLINSTALL I ON ( I.IDINSTALL = M.IDINSTALL ) WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];

        const integrator = Number(install?.IDINTEGRADOR ?? 0);
        const block = integrator > 0 && !LEGACY_WHATSAPP_ALLOWED_INTEGRATORS.includes(integrator);

        await tx.query(`
            UPDATE MLMCMPARAMETER SET VALOR = @0 WHERE CHAVE = @1 AND IDMCM = @2
        `, [block ? '1' : '0', LEGACY_BLOCK_WHATSAPP_KEY, idMcm]);
    }

    /**
     * O usuário automático: sem nome, telefone aleatório, com o endereço do
     * modulocker e um complemento por tipo, síndico do grupo
     * (`qryUsuarioAfterInsert`, `qryEnderecoUsuarioAfterApplyUpdates`, `qryGrupoAfterApplyUpdates`).
     */
    private async insertAutomaticUser(tx: EntityManager, mcm: McmRow, idGroup: number): Promise<void> {

        const [user] = await tx.query(`
            INSERT INTO MLUSUARIO ( TELEFONE, STUSUARIO, FLCADEIRANTE ) VALUES ( @0, 0, 0 );
            SELECT CAST(SCOPE_IDENTITY() AS INT) id;
        `, [String(randomInt(0, 2147483647))]);
        const idUser = Number(user.id);

        if (mcm.IDENDERECO) {

            const [address] = await tx.query(`
                INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE ) OUTPUT INSERTED.IDENDERECO
                SELECT LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE FROM MLENDERECO WHERE IDENDERECO = @0
            `, [mcm.IDENDERECO]);
            const idUserAddress = Number(address.IDENDERECO);

            await tx.query(`
                INSERT INTO MLUSUARIO_MLENDERECO ( IDENDERECO, IDUSUARIO, IDMCM ) VALUES ( @0, @1, @2 )
            `, [idUserAddress, idUser, mcm.IDMCM]);

            await tx.query(`
                INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, ORDEM )
                SELECT @0, IDTIPOCOMPLEMENTO, ORDEM FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @1
            `, [idUserAddress, mcm.IDMCM]);
        }

        await tx.query(`
            INSERT INTO MLGRUPOUSUARIO_MLUSUARIO ( IDGRUPOUSUARIO, IDUSUARIO, FLUSERADM, STUSUARIO ) VALUES ( @0, @1, 1, 0 )
        `, [idGroup, idUser]);
    }

    /**
     * O grupo de usuários e o de backoffice do modulocker, criados na primeira
     * unidade lógica quando faltam (`qryUnidadeLogicaAfterApplyUpdates`). O
     * gatilho `trMLGRUPOUSUARIO` já cria o de backoffice com outro nome; quem
     * vale é o do form.
     */
    private async ensureGroups(tx: EntityManager, mcm: McmRow, name: string): Promise<{ idGroup: number; created: boolean }> {

        const units = `
            SELECT UL.IDUNIDADELOGICA FROM MLUNIDADELOGICA UL
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE MD.IDMCM = @0`;

        const [first] = await tx.query(`
            SELECT MIN(IDUNIDADELOGICA) id FROM ( ${units} ) U
        `, [mcm.IDMCM]);

        const [group] = await tx.query(`
            SELECT TOP 1 IDGRUPOUSUARIO FROM MLGRUPOUSUARIO WHERE IDUNIDADELOGICA IN ( ${units} )
        `, [mcm.IDMCM]) ?? [];

        let idGroup = group ? Number(group.IDGRUPOUSUARIO) : 0;

        if (!group) {

            if (!mcm.IDOWNER) throw new RegistryRefusedError('O condomínio do modulocker não tem owner');

            // `MLGRUPOUSUARIO` tem gatilho: `OUTPUT` sem `INTO` não é aceito.
            const [created] = await tx.query(`
                INSERT INTO MLGRUPOUSUARIO ( IDOWNER, DSGRUPOUSUARIO, IDUNIDADELOGICA ) VALUES ( @0, @1, @2 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) id;
            `, [mcm.IDOWNER, name, Number(first.id)]);

            idGroup = Number(created.id);
        }

        const [backoffice] = await tx.query(`
            SELECT TOP 1 IDGRUPOUSUARIO FROM MLGRUPOUSUARIOBACKOFFICE WHERE IDUNIDADELOGICA IN ( ${units} )
        `, [mcm.IDMCM]) ?? [];

        if (!backoffice)
            await tx.query(`
                INSERT INTO MLGRUPOUSUARIOBACKOFFICE ( IDPERMISSAOACESSO, DSGRUPO, IDUNIDADELOGICA ) VALUES ( 1, @0, @1 )
            `, [name, Number(first.id)]);
        else if (!group)
            await tx.query(`
                UPDATE MLGRUPOUSUARIOBACKOFFICE SET DSGRUPO = @0 WHERE IDGRUPOUSUARIO = @1
            `, [name, Number(backoffice.IDGRUPOUSUARIO)]);

        return { idGroup, created: !group };
    }

    private async hasComplementType(tx: EntityManager, mcm: McmRow, typeId: number): Promise<boolean> {

        const [row] = await tx.query(`
            SELECT 1 found FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @0 AND IDTIPOCOMPLEMENTO = @1
        `, [mcm.IDMCM, Number(typeId)]) ?? [];

        return !!row;
    }

    /** `MLMCMPARAMETER` não tem chave única: atualiza todas as linhas da chave, ou cria uma. */
    private static async upsertMcmParameter(tx: EntityManager, idMcm: number, key: string, value: string): Promise<void> {

        await tx.query(`
            IF EXISTS ( SELECT 1 FROM MLMCMPARAMETER WHERE IDMCM = @0 AND CHAVE = @1 )
                UPDATE MLMCMPARAMETER SET VALOR = @2 WHERE IDMCM = @0 AND CHAVE = @1
            ELSE
                INSERT INTO MLMCMPARAMETER ( IDMCM, CHAVE, VALOR ) VALUES ( @0, @1, @2 )
        `, [idMcm, key, value]);
    }

    private static async update(tx: EntityManager, table: string, key: string, id: number, columns: Columns): Promise<void> {

        const names = Object.keys(columns);

        if (!names.length) return;

        await tx.query(`
            UPDATE ${table} SET ${names.map((name, index) => `${name} = @${index}`).join(', ')}
            WHERE ${key} = @${names.length}
        `, [...names.map((name) => columns[name]), id]);
    }

    private static async requireRow(tx: EntityManager, table: string, key: string, id: unknown, field: string): Promise<void> {

        if (!Number.isInteger(id)) throw new RegistryRefusedError(`${field} inválido`);

        const [row] = await tx.query(`SELECT 1 found FROM ${table} WHERE ${key} = @0`, [id]) ?? [];

        if (!row) throw new RegistryRefusedError(`${field} ${id} não existe`);
    }

    private static parameterTable(kind: RegistryParameterKind): { table: string; size: number } {
        return kind === 'mcm'
            ? { table: 'MLMCMPARAMETER', size: 300 }
            : { table: 'MLPARAMETROOPERACIONAL', size: 100 };
    }

    private static text(value: unknown, size: number, field: string): string {

        const text = String(value ?? '').trim();

        if (text.length > size) throw new RegistryRefusedError(`${field} aceita no máximo ${size} caracteres`);

        return text;
    }

    private static required(value: unknown, size: number, field: string): string {

        const text = RegistryCommandService.text(value, size, field);

        if (!text) throw new RegistryRefusedError(`${field} não pode ficar vazio`);

        return text;
    }
}
