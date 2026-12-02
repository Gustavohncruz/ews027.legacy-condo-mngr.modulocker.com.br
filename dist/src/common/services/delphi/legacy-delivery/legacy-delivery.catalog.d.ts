import { LegacyFilterCatalog } from "../legacy-filter/legacy-filter";
export declare const LEGACY_DELIVERY_WINDOW_DAYS = 120;
export declare const LEGACY_DELIVERY_STATUS_LABELS: Record<string, string>;
export declare const LEGACY_DELIVERY_DATES: {
    createdAt: string;
    pickedAt: string;
    collectedAt: string;
    canceledAt: string;
    lastEventAt: string;
    expiresAt: string;
};
export declare const LEGACY_DELIVERY_UNIT = "(\n    SELECT STRING_AGG(CONVERT(VARCHAR(MAX), UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO)), ' ')\n           WITHIN GROUP (ORDER BY C.ORDEM)\n    FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)\n        JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )\n        JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )\n    WHERE UE.IDUSUARIO = T.IDUSUARIODEST AND UE.IDMCM = L.IDMCM\n)";
export declare const legacyDeliveryUnitMatches: (pattern: string) => string;
export declare const legacyDeliveryTagIn: (placeholders: string[]) => string;
export declare const LEGACY_DELIVERY_DEFAULT_ORDER: {
    readonly attribute: "createdAt";
    readonly direction: "desc";
};
export declare const LEGACY_DELIVERY_TIEBREAK = "T.IDTRANSACAO DESC";
export declare const legacyDeliveryCatalog: LegacyFilterCatalog;
