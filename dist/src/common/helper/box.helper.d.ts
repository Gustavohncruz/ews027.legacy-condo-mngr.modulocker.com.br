export declare enum BoxParametroId {
    DEFAULT = 1,
    THERMAL = 2,
    REGULAR_RESERVABLE = 7,
    HANDI = 8,
    HANDI_THERMAL = 9,
    HANDI_THERMAL_REGULAR = 10
}
export declare function determinarIdParametro(isThermal: boolean, isHandi: boolean, isRegularReservable: boolean): number;
export declare function flagsDeIdParametro(idParametro: number): {
    isHandi: boolean;
    isRegularReservable: boolean;
    isThermal: boolean;
};
