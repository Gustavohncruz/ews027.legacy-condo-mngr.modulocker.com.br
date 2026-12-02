import * as crypto from 'crypto';
import { CahtaTicketService } from 'src/common/services/cahta-ticket/cahta-ticket.service';

/**
 * O ticket deste servico e o do gerador original, byte a byte.
 *
 * O `CahtaTicketService` e a porta do `AccessLayer` — o webservice em
 * `/home/devel/cbsp-creator` que o Delphi chamava para montar o ticket — para
 * TypeScript. O que esta abaixo e o `CBSPcreator.cpp` portado de novo, e a
 * comparacao e do base64 inteiro: ordem dos campos, tamanhos, CRCs,
 * preenchimento, IVs e as duas camadas de ciframento.
 *
 * `rand`, semente de IV e relogio ficam fixos nos dois lados — e so o que
 * varia entre duas emissoes iguais.
 *
 * ## Onde o fonte de referencia nao responde
 *
 * O `cbsp-creator` que temos **recebe** a magic word pronta e nao conhece
 * `pwdHash`, `doItAddress`, `doItType` nem `doItContent` — campos que o Delphi
 * manda. Ele e anterior ao que rodava em producao. Nestes dois pontos quem
 * decide e o QR Code real capturado do aparelho, e e o que o
 * `cahta-ticket-device.spec.ts` trava.
 *
 * O fim da janela diaria e o terceiro: o `CBSPcreator.cpp` trunca `23:59` para
 * 23:50, o QR Code de producao traz 24:00 e o equipamento trata o fim como
 * exclusivo. Aqui vale o de producao ({@link fimDeJanela}).
 */

const RAND = Buffer.from([0x3a, 0x7c]);
const IV_SEED = 0x5b;
const AGORA = Date.UTC(2026, 8, 21, 14, 30, 0);

const ENTRADA = {
    connID: 'bc:dd:c2:d1:b8:ae',
    deviceSeed: '20374aba07e3df935e0d3128c955551e',
    ticketUid: '00000000AE11',
    deviceId: '1373137313',
    userUid: '13f1d90753',
    secretMask: '0900',
    appSeed: '4E5570465541746A3464787344617334',
    phoneUid: '3D37C7996B66',
    pwdHash: '',
    accessCount: 1,
    passwordTimeout: 50,
    passwordTryCount: 3,
    datetimeStart: '2026-09-21T14:30:00.000Z',
    datetimeEnd: '2026-09-21T15:00:00.000Z',
    dailyRestriction: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
        .map((dayOfWeek) => ({ dayOfWeek, timeStart: '00:00', timeEnd: '23:59' })),
    sessionTime: 0,
    doItAddress: '01',
    doItType: '71',
    doItContent: JSON.stringify({
        serialNumber: 'MCM0001',
        expiresAt: '2026-09-21T15:00:00.000Z',
        transaction: 'C92F2E46415036A35D8351881DB094F8',
        box: 38,
    }),
    ack: 1,
    seq: 2,
    timeZone: -3,
};


function crc8(buf: Buffer): number {
    let crc = 0;
    for (const byte of buf) {
        let b = byte;
        for (let i = 0; i < 8; i++) {
            const alto = (b ^ crc) & 0x80;
            crc = (crc << 1) & 0xff;
            if (alto) crc ^= 0x07;
            b = (b << 1) & 0xff;
        }
    }
    return crc;
}

/** dynamicAes_make_crypto_shared */
function cryptoShared(mac: Buffer): Buffer {
    const o = Buffer.alloc(16);
    mac.copy(o, 0, 0, 6);
    for (let i = 6; i < 16; i++)
        o[i] = i % 2 === 0 ? (o[i-1] + o[i-2]*i) & 0xff : ((o[i-1] ? 0 : 1) ^ o[i-2]) & 0xff;
    for (let i = 15; i >= 0; i--)
        o[i] = i % 2 === 0 ? (o[i] + o[(i+1)%16]*i) & 0xff : (o[i] - o[(i+1)%16]*i) & 0xff;
    return o;
}

/** dynamicAes_make_iv */
function makeIv(mac: Buffer, seed: number): Buffer {
    const iv = Buffer.alloc(16);
    for (let i = 0; i < 16; i++) iv[i] = mac[i % 6];
    for (let i = 0; i < seed; i++) iv[i%16] = ((iv[i%16] + iv[(i+1)%16]) * (i+1)) & 0xff;
    return iv;
}

function aes(data: Buffer, key: Buffer, iv: Buffer): Buffer {
    const c = crypto.createCipheriv(key.length === 16 ? 'aes-128-cbc' : 'aes-256-cbc', key, iv);
    c.setAutoPadding(false);
    return Buffer.concat([c.update(data), c.final()]);
}

/** o `if (size % 16 != 0)` das duas camadas */
function pad(buf: Buffer, byte: number): Buffer {
    const resto = buf.length % 16;
    return resto === 0 ? buf : Buffer.concat([buf, Buffer.alloc(16 - resto, byte)]);
}

/** convertTimeLimitToHex: junta hh e mm, tira o quarto caractere e converte */
function limiteDeHora(hhmm: string): number {
    const [h, m] = hhmm.split(':');
    const juntos = `${h}${m}`;
    return Number(juntos.slice(0, 3) + juntos.slice(4));
}

/** O fim da janela como o `AccessLayer` de producao: dezena de minuto de cima. */
function fimDeJanela(hhmm: string): number {
    const [h, m] = hhmm.split(':').map(Number);
    const fim = Math.min(24 * 60, Math.ceil((h * 60 + m) / 10) * 10);
    return Math.floor(fim / 60) * 10 + (fim % 60) / 10;
}

/** convertDateStringToHexTimestamp: le como UTC */
function timestamp(iso: string): Buffer {
    const b = Buffer.alloc(4);
    b.writeUInt32LE(Math.floor(new Date(iso).getTime() / 1000));
    return b;
}

/** magic_word_generate — o CBSPcreator recebe pronto; aqui vale o mesmo calculo */
function magicWord(rand: Buffer, deviceUid: Buffer, userUid: Buffer, pwd: Buffer): Buffer {
    const entrada = Buffer.alloc(32, 0xff);
    let o = 0;
    rand.copy(entrada, o); o += rand.length;
    deviceUid.copy(entrada, o); o += deviceUid.length;
    userUid.copy(entrada, o); o += userUid.length;
    pwd.copy(entrada, o);
    const cifrado = aes(
        entrada,
        Buffer.from('724fb10e70e30f67091f785a7a89968b5cf7a4c8c0964f725383250e6a7088ec', 'hex'),
        Buffer.from('30b32198fb9b4e8114b329c1e2f7d00b', 'hex'),
    );
    return crypto.createHash('sha256').update(cifrado).digest().subarray(0, 10);
}

function comoOCbspCreatorMonta(): string {
    const hex = (s: string) => Buffer.from(s, 'hex');

    const sessionTime = Buffer.alloc(2);
    sessionTime.writeUInt16LE(ENTRADA.sessionTime);

    const conteudo = Buffer.from(ENTRADA.doItContent, 'utf8');
    const doItLen = Buffer.alloc(2);
    doItLen.writeUInt16LE(conteudo.length + 2);
    const doIt = Buffer.concat([doItLen, hex(ENTRADA.doItAddress), hex(ENTRADA.doItType), conteudo]);

    const corpo = Buffer.concat([
        RAND,
        hex(ENTRADA.ticketUid),
        hex(ENTRADA.deviceId),
        hex(ENTRADA.userUid),
        magicWord(RAND, hex(ENTRADA.deviceId), hex(ENTRADA.userUid),
                  hex('8d969eef6ecad3c29a3a629280e686cf')),
        hex(ENTRADA.secretMask),
        hex(ENTRADA.appSeed),
        Buffer.from([ENTRADA.accessCount, ENTRADA.passwordTimeout, ENTRADA.passwordTryCount]),
        timestamp(ENTRADA.datetimeStart),
        timestamp(ENTRADA.datetimeEnd),
        ...ENTRADA.dailyRestriction.map((d) =>
            Buffer.from([limiteDeHora(d.timeStart), fimDeJanela(d.timeEnd)])),
        sessionTime,
        hex(ENTRADA.phoneUid),
        doIt,
    ]);

    const cbmp = Buffer.concat([Buffer.from([crc8(corpo)]), corpo]);

    const cbmpSize = Buffer.alloc(2);
    cbmpSize.writeUInt16LE(cbmp.length);

    const cbmpCifrado = Buffer.concat([
        cbmpSize,
        aes(pad(cbmp, 0x00), hex(ENTRADA.deviceSeed), Buffer.from('0'.repeat(16), 'ascii')),
    ]);

    const tempo = Buffer.alloc(4);
    tempo.writeUInt32LE(Math.floor(AGORA / 1000));
    const ack = Buffer.alloc(2); ack.writeUInt16LE(ENTRADA.ack);
    const seq = Buffer.alloc(2); seq.writeUInt16LE(ENTRADA.seq);

    const cbsp = Buffer.concat([
        Buffer.from([2]),
        tempo,
        Buffer.from([(ENTRADA.timeZone + 24) * 4]),
        ack,
        seq,
        Buffer.from([6]),
        cbmpCifrado,
    ]);

    const connId = Buffer.from(ENTRADA.connID.replace(/:/g, ''), 'hex');
    const cifrado = aes(pad(cbsp, 0x09), cryptoShared(connId), makeIv(connId, IV_SEED));

    const tamanho = Buffer.alloc(2);
    tamanho.writeUInt16LE(cifrado.length);

    return Buffer.concat([
        tamanho, cifrado, Buffer.from([IV_SEED]), Buffer.from([crc8(cifrado)]),
    ]).toString('base64');
}

describe('O ticket deste servico e o do CBSPcreator', () => {

    beforeEach(() => {
        jest.spyOn(crypto, 'randomBytes').mockImplementation(
            ((n: number) => (n === 2 ? Buffer.from(RAND) : Buffer.from([IV_SEED]))) as never,
        );
        jest.spyOn(Date, 'now').mockReturnValue(AGORA);
    });

    afterEach(() => jest.restoreAllMocks());

    it('sai igual byte a byte', async () => {

        const { ticket } = await new CahtaTicketService().generate(ENTRADA as never);

        expect(ticket).toBe(comoOCbspCreatorMonta());
    });
});
