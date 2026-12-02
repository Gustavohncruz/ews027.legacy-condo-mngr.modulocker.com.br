import { LocalSettingsInterface } from "../local-settings/local-settings.interface";

/**
 * Importação das configurações do local — PROPOSTA-IMPORTACAO-LEGADO §6.3 (T13).
 *
 * Payload do pattern `bus-local-settings-import-legacy`. Escreve
 * `tbl_001_local_settings` (§2.7a) e `tbl_002_modulocker_info.settings` (§2.7b).
 *
 * O destino de escopo device é o `modulocker_info.settings` — e não o
 * `device_settings` do ews008 — porque o formato já é chave/valor livre,
 * enquanto o ews008 exigiria uma linha de `device_settings_template` por chave:
 * 141 templates novos só para acomodar o legado (§2.7b).
 */

/**
 * Par chave/valor de configuração de device.
 *
 * Equivalente estrutural do `IMlSettingUpla` do ews033
 * (`src/application/models/modulocker-info/modulocker-info.interface.ts`).
 * Redeclarado aqui porque aquele símbolo vive no `src/` de um serviço, não em
 * componente — importá-lo do ec010 quebraria o build de todos os consumidores.
 */
export interface LocalSettingUplaInterface {
    key: string;
    value: any;
}

export interface LegacyLocalSettingsImportModulockerInterface {
    /** MLMCM.SNMCM */
    serialNumber: string;
    /** União das chaves de escopo device — §2.5 (A) */
    settings: LocalSettingUplaInterface[];
    /** `tbl_010_draft_settings.code` do ews005, preservado quando existir (§2.7b) */
    draftSettingCode?: string;
}

export interface LegacyLocalSettingsImportRequestInterface {
    /** `CondoModel.id` no ews034 */
    condoId: string;
    localSettings: LocalSettingsInterface;
    modulockers: LegacyLocalSettingsImportModulockerInterface[];
}
