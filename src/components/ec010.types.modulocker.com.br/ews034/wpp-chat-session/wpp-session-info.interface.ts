/**
 * Contrato público do resident-enroll (sessão de chat WhatsApp).
 * Servido pelo ews034 em GET/PUT resident-enroll/session-info/{token} e
 * consumido pelo efe001 na página resident-enroll/{token}.
 */

import { ResidenCreatetUnitValueInterface } from "../resident/resident-create-req.interface";

/** Quem iniciou a conversa: um número de telefone ou uma conta Meta/WhatsApp */
export enum WppSessionCallerKind {
    Phone = 'Phone',
    WppAccount = 'WppAccount',
}

export interface WppSessionCaller {
    kind: WppSessionCallerKind;
    value: string;
}

/** Um value de um kind (UnitKindValues): id + texto exibido */
export interface WppSessionKindValue {
    id: string;
    value: string;
}

/** Nível selecionável (acima da "porta" do usuário): o form vira <select> */
export interface WppSessionLevelSelect {
    values: WppSessionKindValue[];
}

/** Nível digitável (a "porta" do usuário) */
export interface WppSessionLevelInput {
    type: 'number' | 'text';
}

/**
 * Duck-typing por chave: `values` presente → selecionável; `type` presente →
 * digitável. O frontend só obedece o objeto recebido.
 */
export type WppSessionBuildingLevel = WppSessionLevelSelect | WppSessionLevelInput;

/**
 * Um kind (UnitKind) do condomínio: `id`/`value` identificam o kind e o restante
 * é duck-typed — `values` presente (kind com UnitKindValues) → selecionável;
 * `type` presente (kind sem values) → digitável, com type text.
 */
export type WppSessionBuildingKind = { id: string; value: string } & WppSessionBuildingLevel;

export interface WppSessionResidentEntry {
    id?: string;

    name: string;
    /** um valor por kind do condomínio ({ kindId, value }); ordem livre (cada
     * item se identifica pelo kindId, que casa com buildingInfo[].id) */
    unit: ResidenCreatetUnitValueInterface[];
    /** pessoa com deficiência (ResidentModel.isHandicap) */
    isHandi?: boolean;
    /** recebe só em boxes reservados/acessíveis (receiveOnlyOnHandiBoxes) */
    receiveOnlyOnHandiBoxes?: boolean;
    /** usuário iFood (ResidentIdentifierModel.isIfoodUser) — por morador */
    isIfoodUser?: boolean;
}

export interface WppSessionCondoInfo {
    name: string;
    description: string;
    address: string;
}

export interface WppSessionInfo {
    /** identidade fixa da conversa (quem nos chamou); null em sessões antigas */
    wppAccount: WppSessionCaller | null;
    /** id da conta (ResidentAccountModel) vinculada à sessão; ausente se não houver */
    id?: string;
    /** telefone de contato, editável */
    phone?: string;
    condo: WppSessionCondoInfo;
    /** descrições dos locais de entrega (modulockers do condo) */
    modulockers: string[];
    /** cadastro existente (edição) ou [] (cadastro novo) */
    residents: WppSessionResidentEntry[];
    /** ordem dos kinds = ordem de render = ordem de residents[].unit */
    buildingInfo: WppSessionBuildingKind[];
}

export interface WppSessionInfoSaveRequest {
    id?: string;

    phone: string;
    /** full-replace: a lista enviada substitui a anterior ([] = excluir tudo) */
    residents: WppSessionResidentEntry[];
}

export interface WppSessionInfoSaveResult {
    saved: boolean;
    /** id da conta (ResidentAccountModel) sob a qual os moradores foram gravados */
    id?: string;
    /** eco dos moradores persistidos; cada `id` é o do destinatário (ResidentIdentifierModel) criado/atualizado */
    residents: WppSessionResidentEntry[];
}
