/**
 * @brief gera o crc8 de um buffer
 * @param buf 
 * @returns 
 */
export function calcCRC8(buf: Buffer): number {
    let crc = 0x00;
    for (let byte of buf) {
      for (let i = 0; i < 8; i++) {
        const temp = ((byte ^ crc) & 0x80);
        crc = (crc << 1) & 0xFF;
        if (temp) crc ^= 0x07;
        byte <<= 1;
      }
    }
    return crc;
  }