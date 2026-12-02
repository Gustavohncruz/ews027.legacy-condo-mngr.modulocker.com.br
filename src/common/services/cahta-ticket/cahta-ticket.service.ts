import { Injectable, Logger } from '@nestjs/common';
import { GenerateTicketDto, DecodeTicketDto } from '../../dto/cahta-ticket/cahta-ticket.dto';
import { magic_word_generate } from './common/magicword';
import { dynamicAes_make_crypto_shared, dynamicAes_make_iv } from './common/dynamicAes';
import { calcCRC8 } from './common/crc8';
import { AesEncryptionUtil, AESMode } from './common/encryption';
import * as crypto from 'crypto';

/**
 * O tipo de CBSP: `2` e o pacote que carrega um CBMP. O equipamento recusa
 * qualquer outro valor antes de olhar o conteudo.
 */
const CBSP_TYPE = 0x02;

/** O tipo de CBMP: `6` e o ticket de acesso. Recusado junto com o tipo acima. */
const CBMP_ID = 0x06;

/** `type(1) + time(4) + tz(1) + ack(2) + seq(2) + cbmpID(1)`. */
const CBSP_HEADER_SIZE = 11;

/**
 * O IV da camada interna sao dezesseis caracteres `'0'`, e nao dezesseis zeros.
 *
 * E o `set_iv("0000000000000000")` do `ticket_processor.c`, que o
 * `DeviceConfig::AES_IV` do equipamento repete. Com zeros binarios o primeiro
 * bloco do ticket sai embaralhado — justo onde ficam o CRC e o `ticketUid`.
 */
const CBMP_IV = Buffer.from('0'.repeat(16), 'ascii');

/** O preenchimento de cada camada, como o gerador original faz. */
const CBMP_PAD_BYTE = 0x00;
const CBSP_PAD_BYTE = 0x09;

/**
 * O MD5 de `1234`, que e a senha que o gerador assume quando nao recebe nenhuma.
 *
 * Ela nao viaja no ticket: entra so no calculo da magic word. O `pwdHash` vazio
 * que o Delphi manda cai aqui.
 */
const DEFAULT_PWD_HASH = '8d969eef6ecad3c29a3a629280e686cf';

@Injectable()
export class CahtaTicketService {
  private readonly logger = new Logger(CahtaTicketService.name);

  async generate(data: GenerateTicketDto): Promise<{ ticket: string }> {
    const { cbmp, cbmpKey } = this.buildCbmp(data);
    const cbmpEncrypted = AesEncryptionUtil.encrypt(
      AESMode.CBC,
      AesEncryptionUtil.padToBlockSize(cbmp, 16, CBMP_PAD_BYTE),
      cbmpKey,
      CBMP_IV
    );

    const timestamp = Math.floor(Date.now() / 1000);
    const timeBytes = Buffer.alloc(4);
    timeBytes.writeUInt32LE(timestamp);

    const tz = (data.timeZone + 24) * 4;
    const ack = Buffer.alloc(2);
    ack.writeUInt16LE(data.ack);
    const seq = Buffer.alloc(2);
    seq.writeUInt16LE(data.seq);
    const cbmpId = Buffer.from([CBMP_ID]);
    const cbspType = Buffer.from([CBSP_TYPE]);

    /**
     * O tamanho do CBMP viaja **em claro**, e e o do texto claro — nao o do
     * ciframento. E por ele que o equipamento sabe quantos bytes decifrar e
     * sobre quantos conferir o CRC interno.
     */
    const cbmpSize = Buffer.alloc(2);
    cbmpSize.writeUInt16LE(cbmp.length);

    const cbspPayload = Buffer.concat([
      cbspType,
      timeBytes,
      Buffer.from([tz]),
      ack,
      seq,
      cbmpId,
      cbmpSize,
      cbmpEncrypted
    ]);

    const connId = Buffer.from(data.connID.replace(/:/g, ''), 'hex');
    const cryptoShared = dynamicAes_make_crypto_shared(connId);
    const ivSeed = crypto.randomBytes(1)[0];
    const iv = dynamicAes_make_iv(connId, ivSeed);

    const cbspEncrypted = AesEncryptionUtil.encrypt(
      AESMode.CBC,
      AesEncryptionUtil.padToBlockSize(cbspPayload, 16, CBSP_PAD_BYTE),
      cryptoShared,
      iv
    );

    const crc = calcCRC8(cbspEncrypted);
    const cbspSize = Buffer.alloc(2);
    cbspSize.writeUInt16LE(cbspEncrypted.length);

    const finalPacket = Buffer.concat([
      cbspSize,
      cbspEncrypted,
      Buffer.from([ivSeed]),
      Buffer.from([crc])
    ]);

    return { ticket: finalPacket.toString('base64') };
  }

  async decode(data: DecodeTicketDto): Promise<GenerateTicketDto> {
    const raw = Buffer.from(data.ticket, 'base64');
    const size = raw.readUInt16LE(0);
    const payload = raw.subarray(2, 2 + size);
    const ivSeed = raw[2 + size];
    const crc = raw[2 + size + 1];

    if (calcCRC8(payload) !== crc) {
      throw new Error('Invalid CRC');
    }

    const connId = Buffer.from(data.connID.replace(/:/g, ''), 'hex');
    const cryptoShared = dynamicAes_make_crypto_shared(connId);
    const iv = dynamicAes_make_iv(connId, ivSeed);

    const decrypted = AesEncryptionUtil.decrypt(AESMode.CBC, payload, cryptoShared, iv);

    const cbmpSize = decrypted.readUInt16LE(CBSP_HEADER_SIZE);
    const cbmp = decrypted.subarray(
      CBSP_HEADER_SIZE + 2,
      CBSP_HEADER_SIZE + 2 + Math.ceil(cbmpSize / 16) * 16
    );

    const cbmpDecrypted = AesEncryptionUtil.decrypt(
      AESMode.CBC,
      cbmp,
      Buffer.from(data.deviceSeed, 'hex'),
      CBMP_IV
    ).subarray(0, cbmpSize);

    return this.extractDtoFromCbmp(cbmpDecrypted);
  }

  private buildCbmp(data: GenerateTicketDto): { cbmp: Buffer; cbmpKey: Buffer } {
    const rand = crypto.randomBytes(2);
    const ticketUid = Buffer.from(data.ticketUid, 'hex');
    const deviceId = Buffer.from(data.deviceId, 'hex');
    const userUid = Buffer.from(data.userUid, 'hex');
    const pwdHash = Buffer.from(data.pwdHash || DEFAULT_PWD_HASH, 'hex');
    const secretMask = Buffer.from(data.secretMask, 'hex');
    const appSeed = Buffer.from(data.appSeed, 'hex');
    const magicWord = magic_word_generate(rand, deviceId, userUid, pwdHash);
    const startTime = this.timestampFromIso(data.datetimeStart);
    const endTime = this.timestampFromIso(data.datetimeEnd);

    const dailyRestrictions = data.dailyRestriction.map(r => Buffer.concat([
      this.timeToByte(r.timeStart),
      this.endTimeToByte(r.timeEnd)
    ]));

    const sessionTime = Buffer.alloc(2);
    sessionTime.writeUInt16LE(data.sessionTime);

    const phoneUid = Buffer.from(data.phoneUid, 'hex');
    const doItAddress = Buffer.from(data.doItAddress, 'hex');
    const doItType = Buffer.from(data.doItType, 'hex');

    let doItContent = Buffer.from(data.doItContent, 'hex');
    if (doItContent.toString('hex') !== data.doItContent.toLowerCase()) {
      doItContent = Buffer.from(data.doItContent, 'utf8');
    }

    const doItLength = Buffer.alloc(2);
    doItLength.writeUInt16LE(doItContent.length + 2);

    const doItField = Buffer.concat([doItLength, doItAddress, doItType, doItContent]);

    let payload = Buffer.concat([
      rand,
      ticketUid,
      deviceId,
      userUid,
      magicWord,
      secretMask,
      appSeed,
      Buffer.from([data.accessCount]),
      Buffer.from([data.passwordTimeout]),
      Buffer.from([data.passwordTryCount]),
      startTime,
      endTime,
      ...dailyRestrictions,
      sessionTime,
      phoneUid,
      doItField
    ]);

    const crc = calcCRC8(payload);

    /**
     * O CRC entra no comeco e **o tamanho nao entra aqui**: ele acompanha o
     * CBMP em claro, dentro do CBSP. Cifrar o tamanho junto desloca o pacote
     * inteiro em dois bytes para quem le.
     */
    return {
      cbmp: Buffer.concat([Buffer.from([crc]), payload]),
      cbmpKey: Buffer.from(data.deviceSeed, 'hex'),
    };
  }

  private extractDtoFromCbmp(cbmp: Buffer): GenerateTicketDto {
    const d: any = {};
    let i = 0;
    i += 1; // skip crc
    i += 2; // skip rand
    d.ticketUid = cbmp.subarray(i, i + 6).toString('hex'); i += 6;
    d.deviceId = cbmp.subarray(i, i + 5).toString('hex'); i += 5;
    d.userUid = cbmp.subarray(i, i + 5).toString('hex'); i += 5;
    i += 10; // magic word
    d.secretMask = cbmp.subarray(i, i + 2).toString('hex'); i += 2;
    d.appSeed = cbmp.subarray(i, i + 16).toString('hex'); i += 16;
    d.accessCount = cbmp[i++];
    d.passwordTimeout = cbmp[i++];
    d.passwordTryCount = cbmp[i++];
    d.datetimeStart = this.hexToIso(cbmp.subarray(i, i + 4)); i += 4;
    d.datetimeEnd = this.hexToIso(cbmp.subarray(i, i + 4)); i += 4;
    d.dailyRestriction = [];
    for (let j = 0; j < 7; j++) {
      const start = cbmp[i++];
      const end = cbmp[i++];
      d.dailyRestriction.push({
        dayOfWeek: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][j],
        timeStart: this.byteToTime(start),
        timeEnd: this.byteToTime(end)
      });
    }
    d.sessionTime = cbmp.readUInt16LE(i); i += 2;
    d.phoneUid = cbmp.subarray(i, i + 6).toString('hex'); i += 6;
    const len = cbmp.readUInt16LE(i); i += 2;
    d.doItAddress = cbmp.subarray(i, i + 1).toString('hex'); i += 1;
    d.doItType = cbmp.subarray(i, i + 1).toString('hex'); i += 1;
    const rawContent = cbmp.subarray(i, i + len - 2);
    try {
      d.doItContent = rawContent.toString('utf8');
      JSON.parse(d.doItContent);
    } catch {
      d.doItContent = rawContent.toString('hex');
    }
    return d;
  }

  private timestampFromIso(iso: string): Buffer {
    const date = new Date(iso);
    const ts = Math.floor(date.getTime() / 1000);
    const buf = Buffer.alloc(4);
    buf.writeUInt32LE(ts);
    return buf;
  }

  private hexToIso(buf: Buffer): string {
    const ts = buf.readUInt32LE();
    return new Date(ts * 1000).toISOString();
  }

  private byteToTime(b: number): string {
    const h = Math.floor(b / 10).toString().padStart(2, '0');
    const m = (b % 10 * 10).toString().padStart(2, '0');
    return `${h}:${m}`;
  }

  private timeToByte(time: string): Buffer {
    const [h, m] = time.split(':').map(Number);
    return Buffer.from([h * 10 + Math.floor(m / 10)]);
  }

  /**
   * O fim da janela e exclusivo no equipamento (`minuto >= fim` recusa), entao
   * arredonda para a dezena de minuto de cima: `23:59` vira 24:00, como no QR
   * Code que o `AccessLayer` de producao emitia. Truncar daria 23:50 e o
   * aparelho recusaria o ticket nos ultimos dez minutos do dia.
   */
  private endTimeToByte(time: string): Buffer {
    const [h, m] = time.split(':').map(Number);
    const fim = Math.min(24 * 60, Math.ceil((h * 60 + m) / 10) * 10);
    return Buffer.from([Math.floor(fim / 60) * 10 + (fim % 60) / 10]);
  }

  private encryptAesCbc(data: Buffer, iv: Buffer, key: Buffer): Buffer {
    const cipher = crypto.createCipheriv(`aes-${key.length * 8}-cbc`, key, iv);
    cipher.setAutoPadding(true);
    return Buffer.concat([cipher.update(data), cipher.final()]);
  }

  private decryptAesCbc(data: Buffer, iv: Buffer, key: Buffer): Buffer {
    const decipher = crypto.createDecipheriv('aes-128-cbc', key, iv);
    decipher.setAutoPadding(false);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
    return this.stripManualPadding(decrypted);
  }

  private stripManualPadding(buf: Buffer): Buffer {
    let end = buf.length;
    while (end > 0 && buf[end - 1] === 0x09) {
      end--;
    }
    return buf.slice(0, end);
  }
}
