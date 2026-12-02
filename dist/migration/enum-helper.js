"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEnumValues = getEnumValues;
function getEnumValues(enumObj) {
    return Object.keys(enumObj)
        .filter(key => isNaN(Number(key)))
        .map(key => String(enumObj[key]));
}
//# sourceMappingURL=enum-helper.js.map