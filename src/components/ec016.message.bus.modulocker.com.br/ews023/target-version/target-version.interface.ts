/** Versão publicada mais recente para um tipo de device. */
export interface TargetVersionEntry {
    kind:        string;
    deviceType:  string | null;
    version:     string;
    hash:        string | null;
    publishedAt: string | null;
}

export interface TargetVersionRequest {
    /** Tipos de device a consultar; vazio devolve todos os publicados. */
    deviceTypes?: string[];
    /** `APK` ou `FIRMWARE`; omitido devolve os dois. */
    kind?: string;
}

export interface TargetVersionResult {
    items: TargetVersionEntry[];
}
