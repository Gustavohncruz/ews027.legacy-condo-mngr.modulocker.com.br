"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prazoDeRetirada = prazoDeRetirada;
exports.roundData = roundData;
function prazoDeRetirada(dhValidity, dhTransacao, validityMinutes) {
    const gravado = dhValidity ? new Date(dhValidity) : undefined;
    if (gravado && gravado.getTime() > 0)
        return roundData(gravado).toISOString();
    if (!dhTransacao)
        return '';
    const somado = new Date(dhTransacao);
    somado.setUTCMinutes(somado.getUTCMinutes() + validityMinutes);
    return roundData(somado).toISOString();
}
function roundData(data) {
    let hora = data.getUTCHours();
    let minuto = data.getUTCMinutes();
    let segundo = 0;
    if (minuto > 30) {
        hora += 1;
        minuto = 0;
    }
    else if (minuto > 0 && minuto < 30) {
        minuto = 30;
    }
    if (hora === 24) {
        hora = 23;
        minuto = 59;
        segundo = 59;
    }
    const arredondado = new Date(data.getTime());
    arredondado.setUTCHours(hora, minuto, segundo, 0);
    return arredondado;
}
//# sourceMappingURL=prazo-de-retirada.js.map