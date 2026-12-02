"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppStatusLabelsEnum = exports.AppStatusEnum = void 0;
var AppStatusEnum;
(function (AppStatusEnum) {
    AppStatusEnum[AppStatusEnum["not_installed"] = 0] = "not_installed";
    AppStatusEnum[AppStatusEnum["installed"] = 1] = "installed";
})(AppStatusEnum || (exports.AppStatusEnum = AppStatusEnum = {}));
var AppStatusLabelsEnum;
(function (AppStatusLabelsEnum) {
    AppStatusLabelsEnum["not_installed"] = "N\u00E3o instalado";
    AppStatusLabelsEnum["installed"] = "Instalado";
})(AppStatusLabelsEnum || (exports.AppStatusLabelsEnum = AppStatusLabelsEnum = {}));
//# sourceMappingURL=app-status.enum.js.map