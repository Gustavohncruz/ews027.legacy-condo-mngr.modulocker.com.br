import { LegacySnapshotSettingsInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-settings.interface";
export interface RawSettingRow {
    snMcm: string;
    chave: string;
    valor: string;
}
export declare class LegacySettingsAssembler {
    assemble(operational: RawSettingRow[], mcm: RawSettingRow[]): LegacySnapshotSettingsInterface;
    private toSetting;
}
