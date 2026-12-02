export declare enum AESMode {
    CBC = "cbc",
    ECB = "ecb"
}
export declare class AesEncryptionUtil {
    static encrypt(mode: AESMode, input: Buffer, key: Buffer, iv?: Buffer): Buffer;
    static decrypt(mode: AESMode, input: Buffer, key: Buffer, iv?: Buffer): Buffer;
    static padToBlockSize(buf: Buffer, blockSize?: number, padByte?: number): Buffer;
    static stripPadding(buf: Buffer, padByte?: number): Buffer;
}
