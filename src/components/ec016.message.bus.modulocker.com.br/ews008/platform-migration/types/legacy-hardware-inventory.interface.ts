/**
 * Inventario de hardware legado descoberto no barramento: ews033 -> ews008 (M16 -> M17).
 * Quem origina e' o evo (M12), na etapa de validacao da orquestracao de migracao.
 * O ews008 usa o inventario para criar/atualizar modulos (tbl_502) e boxes (tbl_503) —
 * sem template (tbl_100/101/102 nunca sao tocadas, D6).
 *
 * O inventario e' SNAPSHOT COMPLETO (D14): descreve o estado final do hardware
 * daquele device. Modulo/box que nao vier aqui e' REMOVIDO pelo consumidor — nao
 * e' upsert incremental. Enviar inventario parcial apaga cadastro.
 */
export interface LegacyInventoryBridgeInterface {
    address: number;
    uid: string;
    serialNumber?: string;
    enrolled: boolean;
}

/**
 * Vocabulario CONGELADO do tamanho do box no canal de migracao (D13).
 *
 * O tamanho trafega SEMPRE por nome, nunca por codigo numerico: os enums das
 * aplicacoes divergem entre si — o condo-evo usa `MlTypes::BoxSize`
 * (`CONTROL=0, P=1, M=2, G=3, GG=4, XG=5`) e o ec010 usa `ModulockerBoxSize`
 * (`P=0, M=1, G=2, GG=3, XG=4, C=5`). Um `P` do evo (1) chegaria no ews008 como
 * `M`, em silencio. Cada aplicacao traduz nome <-> enum proprio na fronteira
 * (no evo, `CONTROL` <-> `C`).
 */
export enum BoxSizeName {
    P  = 'P',
    M  = 'M',
    G  = 'G',
    GG = 'GG',
    XG = 'XG',
    /** Box de controle */
    C  = 'C',
}

export interface LegacyInventoryDriverInterface {
    uid: string;
    slot: number;
    /** Endereco da bridge a que o driver responde */
    bridgeAddress: number;
    tag: number;
    /**
     * Tamanho do box — OBRIGATORIO (D13). Inventario sem tamanho e' inventario
     * invalido: o consumidor recusa, nunca assume default. Quem origina (M12)
     * resolve o tamanho do dado legado local; barramento nao entrega tamanho.
     */
    size: BoxSizeName;
    /** Box termico (refrigerado). Ausente = false. */
    isThermal?: boolean;
}

export interface LegacyHardwareInventoryWriteRequestInterface {
    serialNumber: string;
    /** Id do item de migracao no ews023 — permite ao ews008 reportar o resultado do provisionamento */
    migrationItemId: string;
    bridges: LegacyInventoryBridgeInterface[];
    drivers: LegacyInventoryDriverInterface[];
}

export interface LegacyHardwareInventoryWriteResponseInterface {
    ok: boolean;
    message?: string;
    /** Stack utilizavel para diagnostico em caso de falha (criterio de M17) */
    errorStack?: string;
}
