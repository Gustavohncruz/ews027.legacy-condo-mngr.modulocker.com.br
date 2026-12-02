"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serializeFilterInterface = exports.OrdenationMode = exports.FilterOperatorsDef = void 0;
var FilterOperatorsDef;
(function (FilterOperatorsDef) {
    FilterOperatorsDef[FilterOperatorsDef["eq"] = 0] = "eq";
    FilterOperatorsDef[FilterOperatorsDef["like"] = 1] = "like";
    FilterOperatorsDef[FilterOperatorsDef["in"] = 2] = "in";
    FilterOperatorsDef[FilterOperatorsDef["between"] = 3] = "between";
    FilterOperatorsDef[FilterOperatorsDef["gte"] = 4] = "gte";
    FilterOperatorsDef[FilterOperatorsDef["lte"] = 5] = "lte";
})(FilterOperatorsDef || (exports.FilterOperatorsDef = FilterOperatorsDef = {}));
var OrdenationMode;
(function (OrdenationMode) {
    OrdenationMode[OrdenationMode["asc"] = 0] = "asc";
    OrdenationMode[OrdenationMode["desc"] = 1] = "desc";
})(OrdenationMode || (exports.OrdenationMode = OrdenationMode = {}));
const serializeFilterInterface = (filter) => {
    return {
        name: filter.name ?? undefined,
        operators: filter.operators.map((operator) => FilterOperatorsDef[operator]),
        enumValues: filter.enumValues ?? undefined,
    };
};
exports.serializeFilterInterface = serializeFilterInterface;
//# sourceMappingURL=filter-types.js.map