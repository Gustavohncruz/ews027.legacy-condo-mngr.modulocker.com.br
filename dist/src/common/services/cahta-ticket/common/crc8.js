"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calcCRC8 = calcCRC8;
function calcCRC8(buf) {
    let crc = 0x00;
    for (let byte of buf) {
        for (let i = 0; i < 8; i++) {
            const temp = ((byte ^ crc) & 0x80);
            crc = (crc << 1) & 0xFF;
            if (temp)
                crc ^= 0x07;
            byte <<= 1;
        }
    }
    return crc;
}
//# sourceMappingURL=crc8.js.map