"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calcularSerial = calcularSerial;
const moment = require("moment-timezone");
function calcularSerial(idMcm, agora = new Date()) {
    const local = moment(agora).tz('America/Sao_Paulo');
    const minutos = Math.floor((Date.UTC(local.year(), local.month(), local.date(), local.hours(), local.minutes()) - Date.UTC(2020, 0, 1)) / 60000);
    const codigo = '0A';
    const produto = (codigo.charCodeAt(0) - 48) * 256 + codigo.charCodeAt(1);
    const total = BigInt(minutos) * 2n ** 30n + BigInt(produto) * 2n ** 18n + BigInt(idMcm);
    return {
        serial: total.toString(16).toUpperCase().padStart(14, '0'),
        etiqueta: `${String(minutos).padStart(8, '0')}${codigo}${String(idMcm).padStart(6, '0')}`,
    };
}
//# sourceMappingURL=legacy-serial.helper.js.map