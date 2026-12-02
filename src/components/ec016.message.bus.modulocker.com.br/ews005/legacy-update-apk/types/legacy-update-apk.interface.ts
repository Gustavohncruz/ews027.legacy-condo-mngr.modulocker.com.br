/**
 * Atualizacao de APK do parque LEGADO (Modulocker Condo Delphi): ews023 -> ews005.
 *
 * O ews005 traduz isto na action 6 do app legado (`action/v1`) e entrega pelo
 * canal do proxy `ml.legacy.<serial>` — o unico que o device legado escuta. O
 * canal do atrio (`ml.atrio.procedures`) e' do parque nao-legado e ignora estes
 * seriais, que vivem em outra tabela (tbl_ml_legacy).
 */
export interface LegacyUpdateApkRequestInterface {
    /** Serial do device legado, como esta' em tbl_ml_legacy */
    serialNumber: string;
    /** Lote que originou a ordem; volta em cada etapa da trilha. Ausente na notificacao avulsa. */
    idBatchUpdate?: string;
    /** Base da URL. O device monta `url + "/" + filename` para o apk e `+ ".sign"` para a assinatura */
    url: string;
    /** Precisa terminar em ".apk": o app legado recusa a action caso contrario */
    filename: string;
}

export interface LegacyUpdateApkResponseInterface {
    ok: boolean;
    message?: string;
}
