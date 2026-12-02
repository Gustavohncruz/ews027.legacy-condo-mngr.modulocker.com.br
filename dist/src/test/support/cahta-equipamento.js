"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TICKET_DO_FORMATO_ANTIGO = exports.QRCODE_DO_EQUIPAMENTO = exports.INICIO_DO_DOIT = exports.TAMANHO_DO_CABECALHO_CBSP = exports.IV_DO_EQUIPAMENTO = exports.UID_DO_EQUIPAMENTO = exports.SEED_DO_EQUIPAMENTO = exports.CONN_ID_DO_EQUIPAMENTO = void 0;
exports.crc8 = crc8;
exports.chaveCompartilhada = chaveCompartilhada;
exports.ivDinamico = ivDinamico;
exports.decifra = decifra;
exports.comoOEquipamentoLe = comoOEquipamentoLe;
const crypto = require("crypto");
exports.CONN_ID_DO_EQUIPAMENTO = Buffer.from([0xbc, 0xdd, 0xc2, 0xd1, 0xb8, 0xae]);
exports.SEED_DO_EQUIPAMENTO = Buffer.from('20374aba07e3df935e0d3128c955551e', 'hex');
exports.UID_DO_EQUIPAMENTO = Buffer.from('1373137313', 'hex');
exports.IV_DO_EQUIPAMENTO = Buffer.from('0'.repeat(16), 'ascii');
exports.TAMANHO_DO_CABECALHO_CBSP = 11;
exports.INICIO_DO_DOIT = 80;
exports.QRCODE_DO_EQUIPAMENTO = 'QAHDMFXyQc3I4ReHlo4ANC5DzUWFBt3vhmtSsCR/WqFjqaSWCFZlSJ4Ys2A0Lh83G6LSaU+jtqnLJ6fE5BbT1y61Bi' +
    'L9RpyEnQqD+vciXXdSguDqqx9kQceJE8qKrV/4/z5TQQiOHj0yHO3VxFDFLn+Ife6h0Ib9VdBYlAsZ15R4WyxakAqs' +
    'HDY4YvN32J4slxcRsITo1ofZ+KNABy6v+Z16m2+quu5SlQ4Hd0L+BuSrfe0irW8BfN4qlRy5UEQa5ejgSWVVFejHYR' +
    'DhRQJ0/izP6WRt4uRHWNmjkPuVl7EPFgP5HTHeAwoAkUMTvaKtgjZ3ON2t/SEzrtjuk5XrEjzEaKx1HpwIsDes/g2f' +
    'jb99PR093OKrjI3/nOW4BuJRbZ2AEGr1ZqYGqlrV2QeY32oeMfihyRieTJoW4mrvGXlemdsf';
exports.TICKET_DO_FORMATO_ANTIGO = '8AD+0swjEQvk9zDYCsfq/fTPeuvTxYpWYIqFxRShPP2bn1laT4GTscguJjjvyHbSW7/AhVDNG7P3el4YQwP3VVhb2jXz' +
    'FHyDXInm5umUAg0SU/eZiuBWneFXqJb8fK8J2u5osnYo+/iwohprviGdLG8n7lc29HKkDqE2xSj7As3TvjxhvFuiwtCh' +
    'IYVz84OjLW23t6pG/Jnvn4ZHkuGKMngOeR4wAa1vAyojp3hQd7IeIqoQQvDLRA5Bc87cI18Fu7irzL19erP03BgZMsDU' +
    'WGEn2cBZyVfrJGlutP/Klfn6idGFE5p2sh5JEKN9Rn15xRntWg==';
function crc8(buf) {
    let crc = 0;
    for (const byte of buf) {
        let b = byte;
        for (let i = 0; i < 8; i++) {
            const alto = (b ^ crc) & 0x80;
            crc = (crc << 1) & 0xff;
            if (alto)
                crc ^= 0x07;
            b = (b << 1) & 0xff;
        }
    }
    return crc;
}
function chaveCompartilhada(connId) {
    const out = Buffer.alloc(16);
    connId.copy(out, 0, 0, 6);
    for (let i = 6; i < 16; i++)
        out[i] = i % 2 === 0
            ? (out[i - 1] + out[i - 2] * i) & 0xff
            : ((out[i - 1] ? 0 : 1) ^ out[i - 2]) & 0xff;
    for (let i = 15; i >= 0; i--)
        out[i] = i % 2 === 0
            ? (out[i] + out[(i + 1) % 16] * i) & 0xff
            : (out[i] - out[(i + 1) % 16] * i) & 0xff;
    return out;
}
function ivDinamico(connId, semente) {
    const iv = Buffer.alloc(16);
    for (let i = 0; i < 16; i++)
        iv[i] = connId[i % 6];
    for (let i = 0; i < semente; i++)
        iv[i % 16] = ((iv[i % 16] + iv[(i + 1) % 16]) * (i + 1)) & 0xff;
    return iv;
}
function decifra(dados, chave, iv) {
    const decipher = crypto.createDecipheriv('aes-128-cbc', chave, iv);
    decipher.setAutoPadding(false);
    return Buffer.concat([decipher.update(dados), decipher.final()]);
}
function comoOEquipamentoLe(base64) {
    const bruto = Buffer.from(base64, 'base64');
    const tamanho = bruto.readUInt16LE(0);
    const cifrado = bruto.subarray(2, 2 + tamanho);
    const semente = bruto[2 + tamanho];
    if (bruto.length < 2 + tamanho + 2)
        throw new Error('CBSP truncado');
    if (crc8(cifrado) !== bruto[2 + tamanho + 1])
        throw new Error('CRC do CBSP invalido');
    const cbsp = decifra(cifrado, chaveCompartilhada(exports.CONN_ID_DO_EQUIPAMENTO), ivDinamico(exports.CONN_ID_DO_EQUIPAMENTO, semente));
    if (cbsp[0] !== 2)
        throw new Error(`tipo de CBSP invalido: ${cbsp[0]}`);
    if (cbsp[10] !== 6)
        throw new Error(`tipo de CBMP invalido: ${cbsp[10]}`);
    const tamanhoDoCbmp = cbsp.readUInt16LE(exports.TAMANHO_DO_CABECALHO_CBSP);
    const cbmpCifrado = cbsp.subarray(exports.TAMANHO_DO_CABECALHO_CBSP + 2, exports.TAMANHO_DO_CABECALHO_CBSP + 2 + Math.ceil(tamanhoDoCbmp / 16) * 16);
    const claro = decifra(cbmpCifrado, exports.SEED_DO_EQUIPAMENTO, exports.IV_DO_EQUIPAMENTO)
        .subarray(0, tamanhoDoCbmp);
    if (crc8(claro.subarray(1)) !== claro[0])
        throw new Error('CRC do ticket invalido');
    const deviceUid = claro.subarray(9, 14);
    if (!deviceUid.equals(exports.UID_DO_EQUIPAMENTO))
        throw new Error('dispositivo errado');
    const tamanhoDoDoit = claro.readUInt16LE(exports.INICIO_DO_DOIT);
    const conteudo = claro.subarray(exports.INICIO_DO_DOIT + 4, exports.INICIO_DO_DOIT + 2 + tamanhoDoDoit);
    return {
        ticketUid: claro.subarray(3, 9).toString('hex'),
        deviceUid: deviceUid.toString('hex'),
        userUid: claro.subarray(14, 19).toString('hex'),
        magicWord: claro.subarray(19, 29).toString('hex'),
        secretMask: claro.subarray(29, 31).toString('hex'),
        appSeed: claro.subarray(31, 47).toString('hex'),
        accessCount: claro[47],
        expiraEm: new Date(claro.readUInt32LE(54) * 1000),
        janelaDiaria: [...claro.subarray(58, 72)],
        doitAddress: claro[exports.INICIO_DO_DOIT + 2],
        doitId: claro[exports.INICIO_DO_DOIT + 3],
        doit: JSON.parse(conteudo.toString('utf8')),
    };
}
//# sourceMappingURL=cahta-equipamento.js.map