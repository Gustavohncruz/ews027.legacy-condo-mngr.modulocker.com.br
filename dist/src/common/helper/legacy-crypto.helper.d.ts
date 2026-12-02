export declare class LegacyCryptoHelper {
    static decryptRijndael(encryptedText: string, key: Buffer): string;
    static encryptRijndael(text: string, key: Buffer): string;
    static createKeyFromGuid(guid: string): Buffer;
    static generateMD5Hex(text: string): string;
}
