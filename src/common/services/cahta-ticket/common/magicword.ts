import { AESMode, AesEncryptionUtil } from './encryption';
import * as crypto from 'crypto';

const AES256_KEY = Buffer.from('724fb10e70e30f67091f785a7a89968b5cf7a4c8c0964f725383250e6a7088ec', 'hex');
const AES256_IV = Buffer.from('30b32198fb9b4e8114b329c1e2f7d00b', 'hex');

/**
 * @brief Gera uma magicword de 10 bytes conforme implementado em C
 * @param rand Random buffer (2 bytes)
 * @param deviceUid Device UID (5 bytes)
 * @param userUid User UID (5 bytes)
 * @param password Password hash (16 bytes)
 * @returns Buffer com a magic word (10 bytes)
 */
export function magic_word_generate(
  rand: Buffer,
  deviceUid: Buffer,
  userUid: Buffer,
  password: Buffer
): Buffer {
  const inData = Buffer.alloc(32, 0xFF);
  let offset = 0;
  rand.copy(inData, offset); offset += rand.length;
  deviceUid.copy(inData, offset); offset += deviceUid.length;
  userUid.copy(inData, offset); offset += userUid.length;
  password.copy(inData, offset);

  const encrypted = AesEncryptionUtil.encrypt(
    AESMode.CBC,
    inData,
    AES256_KEY,
    AES256_IV
  );

  const hash = crypto.createHash('sha256').update(encrypted).digest();
  return hash.subarray(0, 10);
}
