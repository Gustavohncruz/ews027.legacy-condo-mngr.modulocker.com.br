"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CorreiosEventProfileNameEnum = exports.CorreiosEventProfileEnum = exports.CorreiosEventNameEnum = exports.CorreiosEventEnum = void 0;
var CorreiosEventEnum;
(function (CorreiosEventEnum) {
    CorreiosEventEnum[CorreiosEventEnum["cd"] = 0] = "cd";
    CorreiosEventEnum[CorreiosEventEnum["dc"] = 1] = "dc";
    CorreiosEventEnum[CorreiosEventEnum["of"] = 2] = "of";
    CorreiosEventEnum[CorreiosEventEnum["ci"] = 3] = "ci";
    CorreiosEventEnum[CorreiosEventEnum["ic"] = 4] = "ic";
    CorreiosEventEnum[CorreiosEventEnum["lg"] = 5] = "lg";
    CorreiosEventEnum[CorreiosEventEnum["re"] = 6] = "re";
    CorreiosEventEnum[CorreiosEventEnum["ar"] = 7] = "ar";
    CorreiosEventEnum[CorreiosEventEnum["ed"] = 8] = "ed";
    CorreiosEventEnum[CorreiosEventEnum["ec"] = 100] = "ec";
    CorreiosEventEnum[CorreiosEventEnum["es"] = 101] = "es";
})(CorreiosEventEnum || (exports.CorreiosEventEnum = CorreiosEventEnum = {}));
var CorreiosEventNameEnum;
(function (CorreiosEventNameEnum) {
    CorreiosEventNameEnum["cd"] = "Bloqueio de compartimentos danificados";
    CorreiosEventNameEnum["dc"] = "Desbloqueio de compartimentos anteriormente bloqueados";
    CorreiosEventNameEnum["of"] = "Encerramento de sess\u00E3o (logoff)";
    CorreiosEventNameEnum["ci"] = "Indisponibilidade total de compartimentos para distribui\u00E7\u00E3o";
    CorreiosEventNameEnum["ic"] = "Tamanho de compartimento selecionado indispon\u00EDvel";
    CorreiosEventNameEnum["lg"] = "Login de usu\u00E1rio";
    CorreiosEventNameEnum["re"] = "Retirada da encomenda";
    CorreiosEventNameEnum["ar"] = "Altera\u00E7\u00E3o do rel\u00F3gio";
    CorreiosEventNameEnum["ed"] = "Equipamento dispon\u00EDvel";
    CorreiosEventNameEnum["ec"] = "Entregue pelo carteiro";
    CorreiosEventNameEnum["es"] = "Entregue pelo S\u00EDndico";
})(CorreiosEventNameEnum || (exports.CorreiosEventNameEnum = CorreiosEventNameEnum = {}));
var CorreiosEventProfileEnum;
(function (CorreiosEventProfileEnum) {
    CorreiosEventProfileEnum[CorreiosEventProfileEnum["system"] = 0] = "system";
    CorreiosEventProfileEnum[CorreiosEventProfileEnum["correios"] = 1] = "correios";
    CorreiosEventProfileEnum[CorreiosEventProfileEnum["resident"] = 2] = "resident";
    CorreiosEventProfileEnum[CorreiosEventProfileEnum["manager"] = 3] = "manager";
})(CorreiosEventProfileEnum || (exports.CorreiosEventProfileEnum = CorreiosEventProfileEnum = {}));
var CorreiosEventProfileNameEnum;
(function (CorreiosEventProfileNameEnum) {
    CorreiosEventProfileNameEnum["system"] = "Sistema";
    CorreiosEventProfileNameEnum["correios"] = "Correios";
    CorreiosEventProfileNameEnum["resident"] = "Cond\u00F4mino";
    CorreiosEventProfileNameEnum["manager"] = "S\u00EDndico";
})(CorreiosEventProfileNameEnum || (exports.CorreiosEventProfileNameEnum = CorreiosEventProfileNameEnum = {}));
//# sourceMappingURL=correios-event-type.enum.js.map