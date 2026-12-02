/**
 * @brief Gera o MAC para o ticket
 * @param mac
 * @returns
 *
 * O byte impar usa NOT **logico** — o resultado e 0 ou 1, e nao o complemento
 * do byte. E o que o `dynamicAes_make_crypto_shared` do `dynamic_aes.c` faz, e
 * o equipamento deriva a chave da camada externa do mesmo jeito: com `~` no
 * lugar, a chave e outra e o QR Code nem chega a ser decifrado.
 */
export function dynamicAes_make_crypto_shared(mac: Buffer): Buffer {
    const out = Buffer.alloc(16);
    mac.copy(out, 0, 0, 6);
  
    for (let i = 6; i < 16; i++) {
      if (i % 2 === 0) {
        out[i] = (out[i - 1] + out[i - 2] * i) & 0xFF;
      } else {
        out[i] = ((out[i - 1] ? 0 : 1) ^ out[i - 2]) & 0xFF;
      }
    }
    for (let i = 15; i >= 0; i--) {
      if (i % 2 === 0) {
        out[i] = (out[i] + out[(i + 1) % 16] * i) & 0xFF;
      } else {
        out[i] = (out[i] - out[(i + 1) % 16] * i) & 0xFF;
      }
    }
    return out;
  }
  
  /**
   * @brief Gera o IV para o ticket
   * @param mac 
   * @param key 
   * @returns 
   */
  export function dynamicAes_make_iv(mac: Buffer, key: number): Buffer {
    const iv = Buffer.alloc(16);
    for (let i = 0; i < 16; i++) {
      iv[i] = mac[i % 6];
    }
    for (let i = 0; i < key; i++) {
      iv[i % 16] = ((iv[i % 16] + iv[(i + 1) % 16]) * (i + 1)) & 0xFF;
    }
    return iv;
  }