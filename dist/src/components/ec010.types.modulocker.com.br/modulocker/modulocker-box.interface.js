"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulockerBoxState = exports.ModulockerBoxSizeNames = exports.ModulockerBoxSize = void 0;
var ModulockerBoxSize;
(function (ModulockerBoxSize) {
    ModulockerBoxSize[ModulockerBoxSize["P"] = 0] = "P";
    ModulockerBoxSize[ModulockerBoxSize["M"] = 1] = "M";
    ModulockerBoxSize[ModulockerBoxSize["G"] = 2] = "G";
    ModulockerBoxSize[ModulockerBoxSize["GG"] = 3] = "GG";
    ModulockerBoxSize[ModulockerBoxSize["XG"] = 4] = "XG";
    ModulockerBoxSize[ModulockerBoxSize["C"] = 5] = "C";
})(ModulockerBoxSize || (exports.ModulockerBoxSize = ModulockerBoxSize = {}));
var ModulockerBoxSizeNames;
(function (ModulockerBoxSizeNames) {
    ModulockerBoxSizeNames["P"] = "P";
    ModulockerBoxSizeNames["M"] = "M";
    ModulockerBoxSizeNames["G"] = "G";
    ModulockerBoxSizeNames["GG"] = "GG";
    ModulockerBoxSizeNames["XG"] = "XG";
    ModulockerBoxSizeNames["C"] = "C";
})(ModulockerBoxSizeNames || (exports.ModulockerBoxSizeNames = ModulockerBoxSizeNames = {}));
var ModulockerBoxState;
(function (ModulockerBoxState) {
    ModulockerBoxState[ModulockerBoxState["unavailable"] = 0] = "unavailable";
    ModulockerBoxState[ModulockerBoxState["availableForOperations"] = 1] = "availableForOperations";
    ModulockerBoxState[ModulockerBoxState["lockedForOperations"] = 2] = "lockedForOperations";
    ModulockerBoxState[ModulockerBoxState["violated"] = 3] = "violated";
})(ModulockerBoxState || (exports.ModulockerBoxState = ModulockerBoxState = {}));
//# sourceMappingURL=modulocker-box.interface.js.map