/**
 * @description Contrato do enrollment público (Fase 5) entre ews034 e ews027
 * sobre o message bus. A chave do MCM é o serialNumber. No BOUNDARY do ews027 a
 * unidade é keyed por `key` (= dsComplemento). Todos os resultados vêm
 * embrulhados em MessageBusResponse { code, message?, payload? }.
 */

/** Unidade no boundary do ews027: `key` é o dsComplemento (não um UUID). */
export interface EnrollUnit {
    key: string;
    value: string;
}

/** Payload de criação/atualização de enrollment (cmd enroll / enroll-update). */
export interface EnrollReq {
    name: string;
    phone: string;
    mcmSerialNumber: string;
    units: EnrollUnit[];
    isHandicap?: boolean;
    receivesInAccessibleBox?: boolean;
}

/** payload da resposta de enroll/enroll-update. */
export interface EnrollResult {
    idUsuario: number;
    uuidUsuario: string;
    reused: boolean;
    mcmSerialNumber: string;
    units: EnrollUnit[];
}

/** Consulta de vínculo por telefone (cmd find-by-phone). */
export interface EnrollFindByPhoneReq {
    phone: string;
    mcmSerialNumber: string;
}

/** payload da consulta por telefone. */
export interface EnrollFindByPhoneResult {
    linked: boolean;
    idUsuario?: number;
    uuidUsuario?: string;
    name?: string;
    units?: EnrollUnit[];
}

/** Consulta da árvore de tipos do MCM (cmd kinds). */
export interface EnrollKindsReq {
    mcmSerialNumber: string;
}

/** Um valor permitido (árvore aninhada) devolvido pelo ews027. */
export interface EnrollAllowedValue {
    id: string;
    value: string;
    items?: EnrollAllowedValue[];
}

/** Um tipo de unidade devolvido pelo ews027 (kindId = dsComplemento). */
export interface EnrollKindItem {
    kindId: string;
    label: string;
    order: number;
    freeText: boolean;
    allowedValues?: EnrollAllowedValue[];
}

/** payload da consulta de tipos. */
export interface EnrollKindsResult {
    kinds: EnrollKindItem[];
}
