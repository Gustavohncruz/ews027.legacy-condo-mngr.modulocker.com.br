/**
 * Importação de device com serial legado — PROPOSTA-IMPORTACAO-LEGADO §6.3 (T5).
 *
 * Payload do pattern `bus-device-import-legacy`. **Sem `templateCode`**: o
 * `modules[].boxes[]` carrega a geometria e o ews008 deriva/reaproveita o
 * template por fingerprint (§1.6.5/§1.6.7).
 *
 * O box entra aqui como `LegacyBoxInput` da §1.6.5 — o que a derivação consome.
 * As flags de acessibilidade **não** vêm resolvidas: `idParametro` viaja cru e o
 * ews008 o decodifica pela tabela-verdade da §1.6.6, gravando em `tbl_503`.
 */

/** `LegacyBoxInput` — §1.6.5 */
export interface LegacyDeviceImportBoxInterface {
    /** MLBOX.NUMERO — == MLTEMPLATEBOXDETAIL.ORDEM (269/269) */
    numero: number;
    /** MLBOX.TAG */
    tag: number;
    /** MLTAMANHOBOX.DESCRICAO — P | M | G | GG | C | XG */
    size: string;
    /** MLBOX.LINHA */
    linha: number;
    /** MLBOX.COLUNA */
    coluna: number;
    /** MLBOX.IDPARAMETRO — config de box, NÃO de template (§1.6.6) */
    idParametro: number;
}

export interface LegacyDeviceImportModuleInterface {
    /** MLMODULE.NRORDER — 1-based; vira o `address` do módulo (§1.6.5) */
    nrOrder: number;
    /** MLTEMPLATEBOX.IDTEMPLATEBOX — só rastreabilidade; o template é derivado, não buscado */
    idTemplateBox: number;
    /** MLTEMPLATEBOX.DSTEMPLATEBOX — alimenta a `description` gerada do template (§1.6.5) */
    dsTemplateBox: string;
    /** Módulo sem boxes gera `ModulockerLayoutUnderivable` (Blocker, §5.4) */
    boxes: LegacyDeviceImportBoxInterface[];
    /**
     * MLUNIDADELOGICA.DSUNIDADE — o rótulo do módulo ("GARAGEM", "RECEPCAO"),
     * 1:1 com `MLMODULE`. Destino: `DeviceModuleModel.description` no ews008
     * (§1.2, §2.5).
     *
     * **Opcional por compatibilidade, não por indiferença.** Ausente, o ews008
     * mantém a `description` gerada do template ("Legado MOD1-111 — 14 boxes") e
     * emite Warning — o fallback é declarado, não silencioso (R9). É o emissor
     * (ews027/ews034) que deve preenchê-lo sempre que `MLUNIDADELOGICA` resolver;
     * o campo existe aqui justamente para que o contrato o induza a isso.
     */
    dsUnidade?: string;
}

export interface LegacyDeviceImportRequestInterface {
    /** MLMCM.SNMCM — já existente no ews008 com outro grupo gera `ModulockerSerialConflict` (§5.4) */
    serialNumber: string;
    /** MLMCM.UUIDMCM */
    uuidMcm: string;
    /** MLMCM.DSMCM */
    description: string;
    /** `CondoModel.id` no ews034 */
    condoId: string;
    activated: boolean;
    modules: LegacyDeviceImportModuleInterface[];
}
