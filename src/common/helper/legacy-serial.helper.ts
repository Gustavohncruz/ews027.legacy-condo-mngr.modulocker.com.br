import * as moment from 'moment-timezone';

/**
 * O `CalcularSerial` do MCMManut (`uDM.pas:510-539`), para o tablet (`0A`):
 * os minutos desde 01/01/2020 no relógio de Brasília em 26 bits, o código do
 * produto em 12 e o `IDMCM` em 18. O número de série é esse total em 14
 * dígitos hexadecimais; a etiqueta é a mesma informação em decimal.
 */
export function calcularSerial(idMcm: number, agora: Date = new Date()): { serial: string; etiqueta: string } {

    const local = moment(agora).tz('America/Sao_Paulo');
    const minutos = Math.floor(
        (Date.UTC(local.year(), local.month(), local.date(), local.hours(), local.minutes()) - Date.UTC(2020, 0, 1)) / 60000,
    );

    const codigo = '0A';
    const produto = (codigo.charCodeAt(0) - 48) * 256 + codigo.charCodeAt(1);

    const total = BigInt(minutos) * 2n ** 30n + BigInt(produto) * 2n ** 18n + BigInt(idMcm);

    return {
        serial: total.toString(16).toUpperCase().padStart(14, '0'),
        etiqueta: `${String(minutos).padStart(8, '0')}${codigo}${String(idMcm).padStart(6, '0')}`,
    };
}
