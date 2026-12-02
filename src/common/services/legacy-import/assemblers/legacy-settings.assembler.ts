import { Injectable } from "@nestjs/common";
import {
    LegacyMcmSettingInterface,
    LegacyOperationalSettingInterface,
    LegacySnapshotSettingsInterface,
} from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-settings.interface";
import { toText } from "./legacy-condo-snapshot.assembler";

/**
 * ACL das fontes de configuração do legado (PROPOSTA §2.3 e §6.4).
 *
 * As duas fontes por MCM chegam ao snapshot **as-is, chave a chave**:
 * `MLPARAMETROOPERACIONAL` (141 chaves em QA) e `MLMCMPARAMETER` (10 chaves).
 * O roteamento (§2.4) e o de-para (§2.5) são da fase de análise do ews034 —
 * aqui **nenhuma chave é filtrada, renomeada ou descartada** (R9).
 *
 * As colunas de configuração do próprio `MLMCM` (`CAHTAVALIDITYMIN`,
 * `APROVACAOAUTOMATICA`, `FLBLOCKCADEIRANTE`, `ENABLEOFFLINEPICKUP`,
 * `ISBROKER_MODULOCKER`, `TECNOLOGIACOMUNICACAO`, `VERSAOTABLET`,
 * `ETIQUETAMCM`, `ISUPGRADED`) não passam por aqui: viajam tipadas em
 * `modulockers[]` (§6.4).
 */

export interface RawSettingRow {
    snMcm: string;
    chave: string;
    valor: string;
}

@Injectable()
export class LegacySettingsAssembler {

    assemble(operational: RawSettingRow[], mcm: RawSettingRow[]): LegacySnapshotSettingsInterface {
        return {
            operational: operational.map((row) => this.toSetting(row)),
            mcm: mcm.map((row) => this.toSetting(row)),
        };
    }

    private toSetting(row: RawSettingRow): LegacyOperationalSettingInterface & LegacyMcmSettingInterface {
        return {
            snMcm: toText(row.snMcm),
            chave: toText(row.chave),
            // String vazia é valor configurado, não ausência — preserva como veio (R9)
            valor: toText(row.valor),
        };
    }
}
