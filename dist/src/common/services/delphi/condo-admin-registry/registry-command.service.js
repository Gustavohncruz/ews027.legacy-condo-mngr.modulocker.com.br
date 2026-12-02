"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var RegistryCommandService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistryCommandService = exports.RegistryConflictError = exports.RegistryRefusedError = void 0;
const crypto_1 = require("crypto");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const legacy_registry_constants_1 = require("../../../constants/legacy-registry.constants");
const box_helper_1 = require("../../../helper/box.helper");
const legacy_serial_helper_1 = require("../../../helper/legacy-serial.helper");
const condo_legacy_service_1 = require("../condo/condo-legacy.service");
const modulocker_dispatch_status_service_1 = require("../condo-admin/modulocker-dispatch-status.service");
const registry_query_service_1 = require("./registry-query.service");
class RegistryRefusedError extends Error {
}
exports.RegistryRefusedError = RegistryRefusedError;
class RegistryConflictError extends Error {
}
exports.RegistryConflictError = RegistryConflictError;
let RegistryCommandService = RegistryCommandService_1 = class RegistryCommandService {
    constructor(dataSource, dispatch) {
        this.dataSource = dataSource;
        this.dispatch = dispatch;
    }
    async createModulocker(body) {
        const razaoSocial = RegistryCommandService_1.required(body?.razaoSocial, 100, 'razaoSocial').toUpperCase();
        const dsInstall = (0, condo_legacy_service_1.removeAcento)(razaoSocial);
        const description = (0, condo_legacy_service_1.removeAcento)(RegistryCommandService_1.required(body.description ?? razaoSocial, 50, 'description').toUpperCase());
        const site = RegistryCommandService_1.required(body.site ?? (0, condo_legacy_service_1.idSiteDoDelphi)(razaoSocial), 32, 'site').toUpperCase();
        const cnpj = String(body.cnpj ?? '').replace(/\D/g, '');
        const cahta = body.cahtaValidityMinutes ?? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.cahtaValidityMinutes;
        const ip = body.ip === undefined ? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.ip : String(body.ip).trim();
        const complementTypeIds = (body.complementTypeIds ?? []).map(Number);
        const address = {
            LOGRADOURO: RegistryCommandService_1.required(body.address?.street, 100, 'address.street'),
            NUMERO: RegistryCommandService_1.required(body.address?.number, 10, 'address.number'),
            BAIRRO: RegistryCommandService_1.required(body.address?.district, 40, 'address.district'),
            CEP: String(body.address?.zipCode ?? '').replace(/\D/g, ''),
            IDCIDADE: body.address?.cityId,
        };
        if (cnpj.length > 14)
            throw new RegistryRefusedError('cnpj aceita no máximo 14 dígitos');
        if (address.CEP.length !== 8)
            throw new RegistryRefusedError('address.zipCode precisa ter 8 dígitos');
        if (!Number.isInteger(cahta) || cahta <= 0)
            throw new RegistryRefusedError('cahtaValidityMinutes precisa ser um inteiro positivo');
        if (!RegistryCommandService_1.IPV4.test(ip))
            throw new RegistryRefusedError('ip precisa ser um IPv4');
        if (new Set(complementTypeIds).size !== complementTypeIds.length)
            throw new RegistryRefusedError('complementTypeIds não pode repetir tipo');
        if (!Array.isArray(body.modules) || !body.modules.length)
            throw new RegistryRefusedError('Informe ao menos um armário');
        let uuid = '';
        await this.dataSource.transaction(async (tx) => {
            await RegistryCommandService_1.requireRow(tx, 'MLCIDADE', 'IDCIDADE', address.IDCIDADE, 'address.cityId');
            if (body.integratorId !== undefined)
                await RegistryCommandService_1.requireRow(tx, 'MLINTEGRADOR', 'IDINTEGRADOR', body.integratorId, 'integratorId');
            for (const id of complementTypeIds)
                await RegistryCommandService_1.requireRow(tx, 'MLTIPOCOMPLEMENTO', 'IDTIPOCOMPLEMENTO', id, 'complementTypeIds');
            const protobufferId = body.protobufferId ?? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.protobufferId;
            await RegistryCommandService_1.requireRow(tx, 'MLSTPROTOBUFFER', 'IDSTPROTOBUFFER', protobufferId, 'protobufferId');
            const refs = {
                STMCM: body.statusId ?? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.statusId,
                IDPARCEIRO: body.partnerId ?? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.partnerId,
                IDMODALIDADE: body.modalityId ?? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.modalityId,
                IDTIPOCONTRATO: body.contractTypeId ?? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.contractTypeId,
                IDTIPOPORTARIA: body.conciergeTypeId ?? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.conciergeTypeId,
            };
            for (const [field, table, key, value] of [
                ['statusId', 'MLSTMCM', 'IDSTMCM', refs.STMCM],
                ['partnerId', 'MLPARCEIRO', 'IDPARCEIRO', refs.IDPARCEIRO],
                ['modalityId', 'MLMODALIDADE', 'IDMODALIDADE', refs.IDMODALIDADE],
                ['contractTypeId', 'MLTIPOCONTRATO', 'IDTIPOCONTRATO', refs.IDTIPOCONTRATO],
                ['conciergeTypeId', 'MLTIPOPORTARIA', 'IDTIPOPORTARIA', refs.IDTIPOPORTARIA],
            ])
                await RegistryCommandService_1.requireRow(tx, table, key, value, field);
            const [taken] = await tx.query(`SELECT 1 found FROM MLINSTALL WHERE IDSITE = @0`, [site]) ?? [];
            if (taken)
                throw new RegistryConflictError(`O site ${site} já é de outro condomínio`);
            const insertAddress = async () => {
                const [row] = await tx.query(`
                    INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE ) OUTPUT INSERTED.IDENDERECO
                    VALUES ( @0, @1, @2, @3, @4 )
                `, [address.LOGRADOURO, address.NUMERO, address.BAIRRO, address.CEP, address.IDCIDADE]);
                return Number(row.IDENDERECO);
            };
            const idMcmAddress = await insertAddress();
            const idOwnerAddress = await insertAddress();
            const ownerName = dsInstall.substring(0, 100);
            const [owner] = await tx.query(`
                INSERT INTO MLOWNER ( IDENDERECO, RAZAOSOCIAL, CNPJ ) OUTPUT INSERTED.IDOWNER VALUES ( @0, @1, @2 )
            `, [idOwnerAddress, ownerName, cnpj || legacy_registry_constants_1.LEGACY_OWNER_EMPTY_CNPJ]);
            const idOwner = Number(owner.IDOWNER);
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
                legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.connId,
                cahta,
                body.automaticApprove === undefined ? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.automaticApprove : (body.automaticApprove ? 1 : 0),
                refs.STMCM,
                refs.IDPARCEIRO,
                refs.IDMODALIDADE,
                refs.IDTIPOCONTRATO,
                refs.IDTIPOPORTARIA,
                ip,
                RegistryCommandService_1.text(body.notes, 200, 'notes'),
                legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.networkTypeId,
                body.blockHandicap === undefined ? legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.blockHandicap : (body.blockHandicap ? 1 : 0),
                legacy_registry_constants_1.LEGACY_NEW_MCM_DEFAULTS.broker,
                protobufferId,
            ]);
            const idMcm = Number(created.id);
            const { serial, etiqueta } = (0, legacy_serial_helper_1.calcularSerial)(idMcm);
            await tx.query(`UPDATE MLMCM SET SNMCM = @0, ETIQUETAMCM = @1 WHERE IDMCM = @2`, [serial, etiqueta, idMcm]);
            const mcm = {
                IDMCM: idMcm, IDINSTALL: idInstall, IDOWNER: idOwner, IDENDERECO: idMcmAddress, IP: ip,
                DSMCM: description, DSINSTALL: dsInstall,
            };
            for (const [index, typeId] of complementTypeIds.entries())
                await tx.query(`
                    INSERT INTO MLMCM_MLTIPOCOMPLEMENTO ( IDTIPOCOMPLEMENTO, IDMCM, ORDEM ) VALUES ( @0, @1, @2 )
                `, [typeId, idMcm, index + 1]);
            for (const module of body.modules)
                await this.insertModule(tx, mcm, module);
            await RegistryCommandService_1.upsertMcmParameter(tx, idMcm, legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.viewQrCode, '1');
            for (const [key, value] of Object.entries(legacy_registry_constants_1.LEGACY_NEW_MCM_OPERATIONAL))
                await tx.query(`
                    INSERT INTO MLPARAMETROOPERACIONAL ( CHAVE, IDMCM, VALOR ) VALUES ( @0, @1, @2 )
                `, [key, idMcm, value]);
            const groups = await this.ensureGroups(tx, mcm, RegistryCommandService_1.groupName(ownerName, description));
            await this.insertAutomaticUser(tx, mcm, groups.idGroup);
            await this.applyBlockWhatsapp(tx, idMcm);
            if (ip !== RegistryCommandService_1.NO_IP)
                await this.dispatch.enqueue(tx, 'config', { idMcm }, RegistryCommandService_1.TASK_NOTE);
            const [row] = await tx.query(`SELECT LOWER(CONVERT(VARCHAR(36), UUIDMCM)) uuid FROM MLMCM WHERE IDMCM = @0`, [idMcm]);
            uuid = row.uuid;
        });
        return uuid;
    }
    async updateOwner(uuid, changes) {
        await this.write(uuid, async (tx, mcm) => {
            const columns = {};
            if (changes?.razaoSocial !== undefined)
                columns.RAZAOSOCIAL = RegistryCommandService_1.text(changes.razaoSocial, 100, 'razaoSocial').toUpperCase();
            if (changes?.cnpj !== undefined) {
                const cnpj = String(changes.cnpj ?? '').replace(/\D/g, '');
                if (!cnpj || cnpj.length > 14)
                    throw new RegistryRefusedError('cnpj precisa ter de 1 a 14 dígitos');
                columns.CNPJ = cnpj;
            }
            if (!mcm.IDOWNER)
                throw new RegistryRefusedError('O condomínio do modulocker não tem owner');
            await RegistryCommandService_1.update(tx, 'MLOWNER', 'IDOWNER', mcm.IDOWNER, columns);
        });
    }
    async updateAddress(uuid, changes) {
        await this.write(uuid, async (tx, mcm) => {
            const columns = {};
            if (changes?.street !== undefined)
                columns.LOGRADOURO = RegistryCommandService_1.required(changes.street, 100, 'street');
            if (changes?.number !== undefined)
                columns.NUMERO = RegistryCommandService_1.required(changes.number, 10, 'number');
            if (changes?.district !== undefined)
                columns.BAIRRO = RegistryCommandService_1.required(changes.district, 40, 'district');
            if (changes?.zipCode !== undefined) {
                const zip = String(changes.zipCode ?? '').replace(/\D/g, '');
                if (zip.length !== 8)
                    throw new RegistryRefusedError('zipCode precisa ter 8 dígitos');
                columns.CEP = zip;
            }
            if (changes?.cityId !== undefined) {
                await RegistryCommandService_1.requireRow(tx, 'MLCIDADE', 'IDCIDADE', changes.cityId, 'cityId');
                columns.IDCIDADE = changes.cityId;
            }
            if (!Object.keys(columns).length)
                return;
            let idAddress = mcm.IDENDERECO;
            if (idAddress) {
                await RegistryCommandService_1.update(tx, 'MLENDERECO', 'IDENDERECO', idAddress, columns);
            }
            else {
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
    async copyAddressToOwner(tx, mcm, idAddress) {
        if (!mcm.IDOWNER)
            return;
        const [owner] = await tx.query(`SELECT IDENDERECO FROM MLOWNER WHERE IDOWNER = @0`, [mcm.IDOWNER]) ?? [];
        if (!owner)
            return;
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
    async addComplementType(uuid, typeId) {
        await this.write(uuid, async (tx, mcm) => {
            await RegistryCommandService_1.requireRow(tx, 'MLTIPOCOMPLEMENTO', 'IDTIPOCOMPLEMENTO', typeId, 'typeId');
            if (await this.hasComplementType(tx, mcm, typeId))
                throw new RegistryConflictError('Tipo de complemento já cadastrado');
            await tx.query(`
                INSERT INTO MLMCM_MLTIPOCOMPLEMENTO ( IDTIPOCOMPLEMENTO, IDMCM, ORDEM )
                SELECT @0, @1, ISNULL(MAX(ORDEM), 0) + 1 FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @1
            `, [typeId, mcm.IDMCM]);
        });
    }
    async replaceComplementType(uuid, typeId, newTypeId) {
        await this.write(uuid, async (tx, mcm) => {
            if (!(await this.hasComplementType(tx, mcm, typeId)))
                throw new registry_query_service_1.RegistryModulockerNotFoundError('Tipo de complemento não está no modulocker');
            await RegistryCommandService_1.requireRow(tx, 'MLTIPOCOMPLEMENTO', 'IDTIPOCOMPLEMENTO', newTypeId, 'newTypeId');
            if (newTypeId !== typeId && await this.hasComplementType(tx, mcm, newTypeId))
                throw new RegistryConflictError('Tipo de complemento já cadastrado');
            await tx.query(`
                UPDATE MLMCM_MLTIPOCOMPLEMENTO SET IDTIPOCOMPLEMENTO = @0 WHERE IDMCM = @1 AND IDTIPOCOMPLEMENTO = @2
            `, [newTypeId, mcm.IDMCM, typeId]);
        });
    }
    async deleteComplementType(uuid, typeId) {
        await this.write(uuid, async (tx, mcm) => {
            const [current] = await tx.query(`
                SELECT ORDEM FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @0 AND IDTIPOCOMPLEMENTO = @1
            `, [mcm.IDMCM, Number(typeId)]) ?? [];
            if (!current)
                throw new registry_query_service_1.RegistryModulockerNotFoundError('Tipo de complemento não está no modulocker');
            await tx.query(`
                DELETE FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @0 AND IDTIPOCOMPLEMENTO = @1
            `, [mcm.IDMCM, Number(typeId)]);
            await tx.query(`
                UPDATE MLMCM_MLTIPOCOMPLEMENTO SET ORDEM = ORDEM - 1 WHERE IDMCM = @0 AND ORDEM > @1
            `, [mcm.IDMCM, Number(current.ORDEM)]);
        });
    }
    async reorderComplementTypes(uuid, typeIds) {
        await this.write(uuid, async (tx, mcm) => {
            const current = (await tx.query(`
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
    async updateModulocker(uuid, changes) {
        await this.write(uuid, async (tx, mcm) => {
            const install = {};
            const columns = {};
            if (changes?.site !== undefined) {
                const site = RegistryCommandService_1.required(changes.site, 32, 'site').toUpperCase();
                const [taken] = await tx.query(`
                    SELECT 1 found FROM MLINSTALL WHERE IDSITE = @0 AND IDINSTALL <> @1
                `, [site, mcm.IDINSTALL ?? -1]) ?? [];
                if (taken)
                    throw new RegistryConflictError(`O site ${site} já é de outro condomínio`);
                install.IDSITE = site;
            }
            if (changes?.condoDescription !== undefined)
                install.DSINSTALL = RegistryCommandService_1.required(changes.condoDescription, 150, 'condoDescription').toUpperCase();
            if (changes?.integratorId !== undefined) {
                if (changes.integratorId !== null)
                    await RegistryCommandService_1.requireRow(tx, 'MLINTEGRADOR', 'IDINTEGRADOR', changes.integratorId, 'integratorId');
                install.IDINTEGRADOR = changes.integratorId;
            }
            let description;
            if (changes?.description !== undefined) {
                description = (0, condo_legacy_service_1.removeAcento)(RegistryCommandService_1.required(changes.description, 50, 'description').toUpperCase());
                columns.DSMCM = description;
            }
            if (changes?.statusId !== undefined) {
                await RegistryCommandService_1.requireRow(tx, 'MLSTMCM', 'IDSTMCM', changes.statusId, 'statusId');
                columns.STMCM = changes.statusId;
            }
            if (changes?.automaticApprove !== undefined)
                columns.APROVACAOAUTOMATICA = changes.automaticApprove ? 1 : 0;
            if (changes?.blockHandicap !== undefined)
                columns.FLBLOCKCADEIRANTE = changes.blockHandicap ? 1 : 0;
            if (changes?.notes !== undefined)
                columns.OBS = RegistryCommandService_1.text(changes.notes, 200, 'notes');
            if (changes?.serialNumber !== undefined) {
                const serial = RegistryCommandService_1.required(changes.serialNumber, 32, 'serialNumber').toUpperCase();
                const [taken] = await tx.query(`
                    SELECT 1 found FROM MLMCM WHERE SNMCM = @0 AND IDMCM <> @1
                `, [serial, mcm.IDMCM]) ?? [];
                if (taken)
                    throw new RegistryConflictError(`O número de série ${serial} já é de outro modulocker`);
                columns.SNMCM = serial;
            }
            if (changes?.ip !== undefined) {
                const ip = String(changes.ip ?? '').trim();
                if (!RegistryCommandService_1.IPV4.test(ip))
                    throw new RegistryRefusedError('ip precisa ser um IPv4');
                columns.IP = ip;
            }
            if (changes?.cahtaValidityMinutes !== undefined) {
                if (!Number.isInteger(changes.cahtaValidityMinutes) || changes.cahtaValidityMinutes <= 0)
                    throw new RegistryRefusedError('cahtaValidityMinutes precisa ser um inteiro positivo');
                columns.CAHTAVALIDITYMIN = changes.cahtaValidityMinutes;
            }
            if (changes?.protobufferId !== undefined) {
                await RegistryCommandService_1.requireRow(tx, 'MLSTPROTOBUFFER', 'IDSTPROTOBUFFER', changes.protobufferId, 'protobufferId');
                columns.PROTOBUFFER = changes.protobufferId;
            }
            for (const [field, table, key, column] of [
                ['partnerId', 'MLPARCEIRO', 'IDPARCEIRO', 'IDPARCEIRO'],
                ['modalityId', 'MLMODALIDADE', 'IDMODALIDADE', 'IDMODALIDADE'],
                ['contractTypeId', 'MLTIPOCONTRATO', 'IDTIPOCONTRATO', 'IDTIPOCONTRATO'],
                ['conciergeTypeId', 'MLTIPOPORTARIA', 'IDTIPOPORTARIA', 'IDTIPOPORTARIA'],
            ]) {
                if (changes?.[field] === undefined)
                    continue;
                await RegistryCommandService_1.requireRow(tx, table, key, changes[field], field);
                columns[column] = changes[field];
            }
            if (Object.keys(install).length) {
                if (!mcm.IDINSTALL)
                    throw new RegistryRefusedError('O modulocker não está em nenhum condomínio');
                await RegistryCommandService_1.update(tx, 'MLINSTALL', 'IDINSTALL', mcm.IDINSTALL, install);
                if (install.DSINSTALL !== undefined)
                    mcm.DSINSTALL = install.DSINSTALL;
                if (mcm.IDOWNER)
                    await tx.query(`
                        UPDATE MLOWNER SET RAZAOSOCIAL = LEFT(@0, 100),
                                           CNPJ = CASE WHEN ISNULL(CNPJ, '') = '' THEN @1 ELSE CNPJ END
                        WHERE IDOWNER = @2
                    `, [mcm.DSINSTALL, legacy_registry_constants_1.LEGACY_OWNER_EMPTY_CNPJ, mcm.IDOWNER]);
            }
            await RegistryCommandService_1.update(tx, 'MLMCM', 'IDMCM', mcm.IDMCM, columns);
            if (description !== undefined) {
                mcm.DSMCM = description;
                await this.propagateDescription(tx, mcm);
            }
            if (columns.IP !== undefined)
                mcm.IP = columns.IP;
        });
    }
    async updateDeliverySettings(uuid, settings) {
        await this.write(uuid, async (tx, mcm) => {
            const operational = [
                [legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.deliverer, settings?.deliverer, legacy_registry_constants_1.LEGACY_DELIVERER_OPTIONS, 'deliverer'],
                [legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.sirenMode, settings?.sirenMode, legacy_registry_constants_1.LEGACY_SIREN_MODE_OPTIONS, 'sirenMode'],
                [
                    legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.regularDeliveryMode,
                    settings?.regularDeliveryMode,
                    legacy_registry_constants_1.LEGACY_REGULAR_DELIVERY_MODE_OPTIONS,
                    'regularDeliveryMode',
                ],
            ];
            for (const [key, value, options, field] of operational) {
                if (value === undefined)
                    continue;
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
                await RegistryCommandService_1.upsertMcmParameter(tx, mcm.IDMCM, legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.viewQrCode, settings.viewQrCode ? '1' : '0');
        });
    }
    async updateModule(uuid, moduleId, changes) {
        await this.write(uuid, async (tx, mcm) => {
            const [module] = await tx.query(`
                SELECT IDMODULE FROM MLMODULE WHERE IDMODULE = @0 AND IDMCM = @1
            `, [Number(moduleId), mcm.IDMCM]) ?? [];
            if (!module)
                throw new registry_query_service_1.RegistryModulockerNotFoundError('Armário não está no modulocker');
            const columns = {};
            if (changes?.description !== undefined)
                columns.DSMODULE = RegistryCommandService_1.text(changes.description, 50, 'description').toUpperCase();
            if (changes?.bridgeAddr !== undefined) {
                if (!Number.isInteger(changes.bridgeAddr) || changes.bridgeAddr < 1 || changes.bridgeAddr > 255)
                    throw new RegistryRefusedError('bridgeAddr precisa ser um inteiro de 1 a 255');
                columns.BRIDGEADDR = changes.bridgeAddr;
            }
            await RegistryCommandService_1.update(tx, 'MLMODULE', 'IDMODULE', Number(moduleId), columns);
        });
    }
    async addModule(uuid, module) {
        let idModule = 0;
        await this.write(uuid, async (tx, mcm) => {
            idModule = await this.insertModule(tx, mcm, module);
            const [owner] = mcm.IDOWNER
                ? await tx.query(`SELECT RAZAOSOCIAL FROM MLOWNER WHERE IDOWNER = @0`, [mcm.IDOWNER]) ?? []
                : [];
            const groups = await this.ensureGroups(tx, mcm, RegistryCommandService_1.groupName(owner?.RAZAOSOCIAL ?? '', mcm.DSMCM));
            if (groups.created)
                await this.insertAutomaticUser(tx, mcm, groups.idGroup);
        });
        return idModule;
    }
    async insertModule(tx, mcm, module) {
        await RegistryCommandService_1.requireRow(tx, 'MLTEMPLATEBOX', 'IDTEMPLATEBOX', module?.templateId, 'templateId');
        const [template] = await tx.query(`SELECT DSTEMPLATEBOX FROM MLTEMPLATEBOX WHERE IDTEMPLATEBOX = @0`, [module.templateId]);
        const details = await tx.query(`
            SELECT IDTEMPLATEBOXDETAIL, IDTAMANHOBOX, ORDEM, LINHA, COLUNA, CHANNEL
            FROM MLTEMPLATEBOXDETAIL WHERE IDTEMPLATEBOX = @0
            ORDER BY COLUNA, LINHA
        `, [module.templateId]) ?? [];
        if (!details.length)
            throw new RegistryRefusedError(`O modelo ${module.templateId} não tem portas`);
        const [count] = await tx.query(`SELECT COUNT(*) modules FROM MLMODULE WHERE IDMCM = @0`, [mcm.IDMCM]);
        const order = module.order ?? Number(count.modules) + 1;
        if (!Number.isInteger(order) || order < 1 || order > 255)
            throw new RegistryRefusedError('order precisa ser um inteiro de 1 a 255');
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
            RegistryCommandService_1.text(module.description ?? template.DSTEMPLATEBOX, 50, 'description').toUpperCase(),
            RegistryCommandService_1.text(module.notes, 200, 'notes').toUpperCase(),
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
        `, [mcm.IDMCM, legacy_registry_constants_1.LEGACY_CONTROLLER_BOX_TAG]);
        let tag = Number(lastTag.tag) + 1;
        for (const detail of details) {
            const controller = Number(detail.CHANNEL) === legacy_registry_constants_1.LEGACY_CONTROLLER_BOX_TAG;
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
                controller ? legacy_registry_constants_1.LEGACY_CONTROLLER_BOX_TAG : tag++,
            ]);
        }
        return idModule;
    }
    async updateBoxes(uuid, boxes) {
        if (!Array.isArray(boxes) || boxes.length === 0)
            throw new RegistryRefusedError('Informe ao menos uma porta');
        await this.write(uuid, async (tx, mcm) => {
            for (const box of boxes) {
                const tag = Number(box?.tag);
                if (tag === legacy_registry_constants_1.LEGACY_CONTROLLER_BOX_TAG)
                    throw new RegistryRefusedError('A porta controladora não tem parâmetro');
                const parameterId = box?.parameterId !== undefined
                    ? Number(box.parameterId)
                    : (0, box_helper_1.determinarIdParametro)(!!box?.thermal, !!box?.handicap, !!box?.reserved);
                await RegistryCommandService_1.requireRow(tx, 'MLPARAMETRO', 'IDPARAMETRO', parameterId, 'parameterId');
                const updated = await tx.query(`
                    UPDATE B SET B.IDPARAMETRO = @0
                    OUTPUT INSERTED.IDBOX
                    FROM MLBOX B
                        JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                        JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
                    WHERE MD.IDMCM = @1 AND B.TAG = @2
                `, [parameterId, mcm.IDMCM, tag]) ?? [];
                if (!updated.length)
                    throw new registry_query_service_1.RegistryModulockerNotFoundError(`A porta ${tag} não está no modulocker`);
            }
        });
    }
    async listParameters(uuid, kind) {
        const mcm = await this.mcmOf(this.dataSource.manager, uuid);
        const { table } = RegistryCommandService_1.parameterTable(kind);
        const rows = await this.dataSource.query(`
            SELECT CHAVE, VALOR FROM ${table} WITH(NOLOCK) WHERE IDMCM = @0 ORDER BY CHAVE
        `, [mcm.IDMCM]) ?? [];
        return rows.map((row) => ({ key: row.CHAVE, value: row.VALOR ?? '' }));
    }
    async updateParameter(uuid, kind, key, value) {
        const { table, size } = RegistryCommandService_1.parameterTable(kind);
        const text = RegistryCommandService_1.text(value, size, 'value');
        await this.write(uuid, async (tx, mcm) => {
            const [existing] = await tx.query(`
                SELECT 1 found FROM ${table} WHERE IDMCM = @0 AND CHAVE = @1
            `, [mcm.IDMCM, String(key ?? '')]) ?? [];
            if (!existing)
                throw new registry_query_service_1.RegistryModulockerNotFoundError(`O parâmetro ${key} não está no modulocker`);
            await tx.query(`
                UPDATE ${table} SET VALOR = @0 WHERE IDMCM = @1 AND CHAVE = @2
            `, [text, mcm.IDMCM, String(key ?? '')]);
        });
    }
    async write(uuid, work) {
        await this.dataSource.transaction(async (tx) => {
            const mcm = await this.mcmOf(tx, uuid);
            await work(tx, mcm);
            await this.applyBlockWhatsapp(tx, mcm.IDMCM);
            const ip = String(mcm.IP ?? '').trim();
            if (ip && ip !== RegistryCommandService_1.NO_IP)
                await this.dispatch.enqueue(tx, 'config', { idMcm: mcm.IDMCM }, RegistryCommandService_1.TASK_NOTE);
        });
    }
    async mcmOf(tx, uuid) {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(uuid ?? '')))
            throw new registry_query_service_1.RegistryModulockerNotFoundError('Modulocker não localizado');
        const [mcm] = await tx.query(`
            SELECT M.IDMCM, M.IDINSTALL, M.IDENDERECO, M.IP, M.DSMCM, I.DSINSTALL,
                   CASE WHEN G.IDOWNER > 0 THEN G.IDOWNER ELSE I.IDOWNER END IDOWNER
            FROM MLMCM M
                LEFT JOIN MLINSTALL I ON ( I.IDINSTALL = M.IDINSTALL )
                OUTER APPLY ( ${registry_query_service_1.RegistryQueryService.groupOfMcm('M.IDMCM')} ) G
            WHERE M.UUIDMCM = @0
        `, [String(uuid)]) ?? [];
        if (!mcm)
            throw new registry_query_service_1.RegistryModulockerNotFoundError('Modulocker não localizado');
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
    async propagateDescription(tx, mcm) {
        const name = `${(0, condo_legacy_service_1.removeAcento)(mcm.DSINSTALL)} : ${(0, condo_legacy_service_1.removeAcento)(mcm.DSMCM)}`.substring(0, 50);
        await tx.query(`
            UPDATE MLUNIDADELOGICA SET DSUNIDADE = @0
            WHERE IDUNIDADELOGICA IN (
                SELECT UL.IDUNIDADELOGICA FROM MLUNIDADELOGICA UL
                    JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
                WHERE MD.IDMCM = @1
            )
        `, [name, mcm.IDMCM]);
    }
    static groupName(razaoSocial, description) {
        return `${razaoSocial} : ${description}`.substring(0, 50);
    }
    async applyBlockWhatsapp(tx, idMcm) {
        const [install] = await tx.query(`
            SELECT I.IDINTEGRADOR FROM MLMCM M LEFT JOIN MLINSTALL I ON ( I.IDINSTALL = M.IDINSTALL ) WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];
        const integrator = Number(install?.IDINTEGRADOR ?? 0);
        const block = integrator > 0 && !legacy_registry_constants_1.LEGACY_WHATSAPP_ALLOWED_INTEGRATORS.includes(integrator);
        await tx.query(`
            UPDATE MLMCMPARAMETER SET VALOR = @0 WHERE CHAVE = @1 AND IDMCM = @2
        `, [block ? '1' : '0', legacy_registry_constants_1.LEGACY_BLOCK_WHATSAPP_KEY, idMcm]);
    }
    async insertAutomaticUser(tx, mcm, idGroup) {
        const [user] = await tx.query(`
            INSERT INTO MLUSUARIO ( TELEFONE, STUSUARIO, FLCADEIRANTE ) VALUES ( @0, 0, 0 );
            SELECT CAST(SCOPE_IDENTITY() AS INT) id;
        `, [String((0, crypto_1.randomInt)(0, 2147483647))]);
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
    async ensureGroups(tx, mcm, name) {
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
            if (!mcm.IDOWNER)
                throw new RegistryRefusedError('O condomínio do modulocker não tem owner');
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
    async hasComplementType(tx, mcm, typeId) {
        const [row] = await tx.query(`
            SELECT 1 found FROM MLMCM_MLTIPOCOMPLEMENTO WHERE IDMCM = @0 AND IDTIPOCOMPLEMENTO = @1
        `, [mcm.IDMCM, Number(typeId)]) ?? [];
        return !!row;
    }
    static async upsertMcmParameter(tx, idMcm, key, value) {
        await tx.query(`
            IF EXISTS ( SELECT 1 FROM MLMCMPARAMETER WHERE IDMCM = @0 AND CHAVE = @1 )
                UPDATE MLMCMPARAMETER SET VALOR = @2 WHERE IDMCM = @0 AND CHAVE = @1
            ELSE
                INSERT INTO MLMCMPARAMETER ( IDMCM, CHAVE, VALOR ) VALUES ( @0, @1, @2 )
        `, [idMcm, key, value]);
    }
    static async update(tx, table, key, id, columns) {
        const names = Object.keys(columns);
        if (!names.length)
            return;
        await tx.query(`
            UPDATE ${table} SET ${names.map((name, index) => `${name} = @${index}`).join(', ')}
            WHERE ${key} = @${names.length}
        `, [...names.map((name) => columns[name]), id]);
    }
    static async requireRow(tx, table, key, id, field) {
        if (!Number.isInteger(id))
            throw new RegistryRefusedError(`${field} inválido`);
        const [row] = await tx.query(`SELECT 1 found FROM ${table} WHERE ${key} = @0`, [id]) ?? [];
        if (!row)
            throw new RegistryRefusedError(`${field} ${id} não existe`);
    }
    static parameterTable(kind) {
        return kind === 'mcm'
            ? { table: 'MLMCMPARAMETER', size: 300 }
            : { table: 'MLPARAMETROOPERACIONAL', size: 100 };
    }
    static text(value, size, field) {
        const text = String(value ?? '').trim();
        if (text.length > size)
            throw new RegistryRefusedError(`${field} aceita no máximo ${size} caracteres`);
        return text;
    }
    static required(value, size, field) {
        const text = RegistryCommandService_1.text(value, size, field);
        if (!text)
            throw new RegistryRefusedError(`${field} não pode ficar vazio`);
        return text;
    }
};
exports.RegistryCommandService = RegistryCommandService;
RegistryCommandService.NO_IP = '0.0.0.0';
RegistryCommandService.TASK_NOTE = 'Manutenção do cadastro legado';
RegistryCommandService.IPV4 = /^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$/;
exports.RegistryCommandService = RegistryCommandService = RegistryCommandService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        modulocker_dispatch_status_service_1.ModulockerDispatchStatusService])
], RegistryCommandService);
//# sourceMappingURL=registry-command.service.js.map