import { ResidentUnitValueInterface } from "../../../ews034/resident/resident.interface";

/**
 * @brief Payload de enroll de usuário na trilha legada (userEnrollVersion=0).
 *
 * Espelha a auto-inclusão do endpoint mobile Delphi (TUserAdd.New) porém SEM
 * token de ativação. O usuário é GLOBAL por telefone: se já existir um MLUSUARIO
 * com este telefone, o IDUSUARIO é reaproveitado (nunca duplicado / sobrescrito)
 * e apenas o vínculo deste condomínio é adicionado.
 *
 * O MCM é identificado pelo SERIAL NUMBER do modulocker (MLMCM.SNMCM), igual à
 * ponte já estabelecida ews034 -> Delphi (SyncResidentDelphiService envia
 * snMcm = ModulockerCondoModel.serialNumber). O ews034 NÃO possui UUIDMCM/UUIDINSTALL.
 */
export interface UserEnrollReqInterface {
    /** Nome do morador (gravado em MLUSUARIO.NMUSUARIO em caixa alta). */
    name: string;
    /** Telefone do morador (chave global em MLUSUARIO.TELEFONE). */
    phone: string;
    /** Serial number do modulocker (MLMCM.SNMCM) para resolver o MCM/grupo. */
    mcmSerialNumber: string;
    /** Seleção de unidade (chave/valor) -> vira MLCOMPLEMENTO por tipo. */
    units: ResidentUnitValueInterface[];
    /** Cadeirante -> MLUSUARIO.FLCADEIRANTE (aplicado apenas na criação de novo usuário). */
    isHandicap?: boolean;
    /** Recebe em boxes acessíveis -> MLUSUARIO.FLRECEIVEINCOMMONBOXES (apenas na criação). */
    receivesInAccessibleBox?: boolean;
}

/**
 * @brief Payload de consulta de dedup por telefone dentro de um condomínio.
 */
export interface UserEnrollFindByPhoneReqInterface {
    phone: string;
    /** Serial number do modulocker (MLMCM.SNMCM). */
    mcmSerialNumber: string;
}

/**
 * @brief Resultado do enroll/update.
 */
export interface UserEnrollResultInterface {
    idUsuario: number;
    uuidUsuario: string;
    /** true quando um MLUSUARIO existente (mesmo telefone) foi reaproveitado. */
    reused: boolean;
    mcmSerialNumber: string;
    units: ResidentUnitValueInterface[];
}

/**
 * @brief Resultado da consulta de dedup por telefone no condomínio (read-only).
 */
export interface UserEnrollLinkInterface {
    /** true quando o telefone já está vinculado a este condomínio. */
    linked: boolean;
    idUsuario?: number;
    uuidUsuario?: string;
    name?: string;
    units?: ResidentUnitValueInterface[];
}

/**
 * @brief Payload de consulta dos KINDS de complemento de um condomínio.
 */
export interface EnrollComplementKindsReqInterface {
    /** Serial number do modulocker (MLMCM.SNMCM). */
    mcmSerialNumber: string;
}

/**
 * @brief Valor permitido de um complemento (nível). No modelo Delphi os valores
 *        NÃO são aninhados (a hierarquia é expressa pela lista ordenada de kinds),
 *        portanto `items` permanece indefinido — o campo existe apenas para paridade
 *        de contrato com a trilha nativa (v1).
 */
export interface EnrollComplementValueInterface {
    /** IDMCM_COMPLEMENTOPADRAO como string. */
    id: string;
    value: string;
    items?: EnrollComplementValueInterface[];
}

/**
 * @brief Tipo de complemento (kind) de um condomínio, ordenado outer->inner.
 */
export interface EnrollComplementKindInterface {
    /** DSCOMPLEMENTO. Token que liga kinds <-> units (== ResidentUnitValueInterface.key). */
    kindId: string;
    /** DSCOMPLEMENTO (igual ao kindId). */
    label: string;
    /** ORDEM (MLMCM_MLTIPOCOMPLEMENTO.ORDEM), menor = mais externo. */
    order: number;
    /** true APENAS para o último nível (maior ORDEM), digitado livremente (ex.: apartamento). */
    freeText: boolean;
    /**
     * Conjunto de valores (MLMCM_COMPLEMENTOPADRAO) para os níveis NÃO-finais (seleção).
     * Sempre presente quando freeText=false (array vazio se não houver padrão cadastrado);
     * ausente quando freeText=true.
     */
    allowedValues?: EnrollComplementValueInterface[];
}

/**
 * @brief Resultado normalizado dos kinds de complemento (transparente v0/v1).
 */
export interface EnrollComplementKindsResultInterface {
    kinds: EnrollComplementKindInterface[];
}
