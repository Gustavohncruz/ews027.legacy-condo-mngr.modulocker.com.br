import { DataSource } from "typeorm";
import { AppBffUserRemoveService } from "../app-bff/app-bff-user-remove.service";
import { CondoAdminUserCommandService } from "./condo-admin-user-command.service";
import { ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";
import { CreateUsuarioDto, FilterUsuarioDto, UpdateUsuarioDto } from "src/common/controllers/frontend-cad-user/type/frontend-cad-user.dto";
import { HttpService } from "@nestjs/axios";
export interface CondoAdminLegacyKind {
    id: number;
    name: string;
    onlyNumber: boolean;
    freeText: boolean;
    values: string[];
}
export interface CondoAdminLegacyUserInput {
    condoId: number;
    name: string;
    phone: string;
    kinds?: Array<{
        kindId: number;
        value: string;
    }>;
}
export interface CondoAdminLegacyUserView {
    id: number;
    condoId: number;
    name: string;
    phone: string;
    kinds: Array<{
        kindId: number;
        name: string;
        value: string;
    }>;
}
export declare class CondoAdminLegacyUserService {
    private readonly dataSource;
    private readonly commands;
    private readonly dispatch;
    private readonly remover;
    private readonly httpService;
    private readonly logger;
    private static readonly MIN_PHONE_LENGTH;
    private static readonly ORIGEM_FRONT;
    private static readonly ACTIVE;
    private static readonly TASK_NOTE;
    private static readonly DUPLICATE;
    constructor(dataSource: DataSource, commands: CondoAdminUserCommandService, dispatch: ModulockerDispatchStatusService, remover: AppBffUserRemoveService, httpService: HttpService);
    listKinds(condoId: number, scopedCondoIds?: string[]): Promise<{
        condoId: number;
        kinds: CondoAdminLegacyKind[];
    }>;
    create(input: CondoAdminLegacyUserInput, scopedCondoIds?: string[]): Promise<CondoAdminLegacyUserView & {
        reactivated: boolean;
    }>;
    update(idUsuario: number, input: CondoAdminLegacyUserInput, scopedCondoIds?: string[]): Promise<CondoAdminLegacyUserView>;
    remove(idUsuario: number, condoId: number, scopedCondoIds?: string[]): Promise<void>;
    private readCondo;
    private readUser;
    private read;
    private findSame;
    private unitsOf;
    private insertUser;
    private reactivate;
    private writeKinds;
    private parseKinds;
    private validate;
    private static activeMcms;
    private static mcmList;
    private static digits;
    private static normalize;
    findAll(query: FilterUsuarioDto): Promise<{
        data: any;
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(idUsuario: number): Promise<any>;
    create2(dto: CreateUsuarioDto): Promise<any>;
    update2(idUsuario: number, dto: UpdateUsuarioDto): Promise<any>;
    private upsertVinculoMcm;
    private notificarMcms;
    listMcmsAtivos(): Promise<any>;
    getComplementosConfigMcm(idMcm: number): Promise<any>;
    listStatusUsuario(): Promise<any>;
}
