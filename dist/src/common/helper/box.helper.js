"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BoxParametroId = void 0;
exports.determinarIdParametro = determinarIdParametro;
exports.flagsDeIdParametro = flagsDeIdParametro;
var BoxParametroId;
(function (BoxParametroId) {
    BoxParametroId[BoxParametroId["DEFAULT"] = 1] = "DEFAULT";
    BoxParametroId[BoxParametroId["THERMAL"] = 2] = "THERMAL";
    BoxParametroId[BoxParametroId["REGULAR_RESERVABLE"] = 7] = "REGULAR_RESERVABLE";
    BoxParametroId[BoxParametroId["HANDI"] = 8] = "HANDI";
    BoxParametroId[BoxParametroId["HANDI_THERMAL"] = 9] = "HANDI_THERMAL";
    BoxParametroId[BoxParametroId["HANDI_THERMAL_REGULAR"] = 10] = "HANDI_THERMAL_REGULAR";
})(BoxParametroId || (exports.BoxParametroId = BoxParametroId = {}));
function determinarIdParametro(isThermal, isHandi, isRegularReservable) {
    const cadeirante = isHandi || isRegularReservable;
    if (cadeirante) {
        if (isRegularReservable) {
            return isThermal
                ? BoxParametroId.HANDI_THERMAL_REGULAR
                : BoxParametroId.REGULAR_RESERVABLE;
        }
        return isThermal
            ? BoxParametroId.HANDI_THERMAL
            : BoxParametroId.HANDI;
    }
    return isThermal
        ? BoxParametroId.THERMAL
        : BoxParametroId.DEFAULT;
}
function flagsDeIdParametro(idParametro) {
    return {
        isHandi: [7, 8, 9, 10].includes(idParametro),
        isRegularReservable: [7, 10].includes(idParametro),
        isThermal: [2, 9, 10].includes(idParametro),
    };
}
//# sourceMappingURL=box.helper.js.map