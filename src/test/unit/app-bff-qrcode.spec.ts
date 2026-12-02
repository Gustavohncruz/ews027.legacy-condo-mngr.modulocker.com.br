import * as crypto from 'crypto';
import {
    AppBffQrCodeService,
    QrCodeNotMineError,
} from 'src/common/services/delphi/app-bff/app-bff-qrcode.service';
import { chaveBoxDelphi } from 'src/common/services/delphi/crypto/chave-box';

/**
 * O QRCode de cadastro exibido na tela do modulocker.
 *
 * ## O que precisa estar travado
 *
 * Este teste cifra do jeito que o `ModulockerService.processKeepAlive` cifra —
 * UTF-16LE, preenchido com NUL até múltiplo de 16 bytes, `aes-256-cbc` sem
 * padding automático, IV na frente — e só então manda decifrar. É o **mesmo
 * caminho de ida e volta que roda em produção**: qualquer um desses detalhes
 * trocado no service faz este teste reprovar, em vez de o morador descobrir no
 * armário que o cadastro não abre.
 *
 * E decifrar com a chave errada **não lança**: sai lixo. Por isso a recusa é
 * testada pelo resultado, e não pela exceção — o service tem que olhar o texto
 * de volta antes de acreditar nele.
 */
describe('AppBffQrCodeService', () => {
    const service = new AppBffQrCodeService();

    /** O mesmo empacotamento do `processKeepAlive`, para fechar o ciclo. */
    function comoOModulockerGera(conteudo: string): string {
        const iv = crypto.randomBytes(16);

        let texto = conteudo;
        const resto = texto.length % 8;
        if (resto !== 0) texto += '\0'.repeat(8 - resto);

        const cipher = crypto.createCipheriv('aes-256-cbc', chaveBoxDelphi(), iv);
        cipher.setAutoPadding(false);

        const cifrado = Buffer.concat([cipher.update(texto, 'utf16le'), cipher.final()]);

        return Buffer.concat([iv, cifrado]).toString('base64');
    }

    it('devolve o IDMCM do token que o proprio modulocker gerou', () => {
        const ticket = comoOModulockerGera('4001,20260825143000123');

        expect(service.resolve(ticket)).toEqual({ idMcm: 4001 });
    });

    /**
     * O carimbo de tempo **não é conferido**, e não pode passar a ser: o QRCode
     * fica dias na tela do equipamento, e o Delphi lê só o `IDMCM`.
     */
    it('aceita token antigo: o carimbo de tempo nao expira', () => {
        const ticket = comoOModulockerGera('4001,20200101000000000');

        expect(service.resolve(ticket)).toEqual({ idMcm: 4001 });
    });

    /** Como o Delphi ainda no ar gera: string ANSI, um byte por caractere. */
    function comoODelphiGera(conteudo: string): string {
        const iv = crypto.randomBytes(16);

        let texto = conteudo;
        const resto = texto.length % 16;
        if (resto !== 0) texto += '\0'.repeat(16 - resto);

        const cipher = crypto.createCipheriv('aes-256-cbc', chaveBoxDelphi(), iv);
        cipher.setAutoPadding(false);

        const cifrado = Buffer.concat([cipher.update(Buffer.from(texto, 'latin1')), cipher.final()]);

        return Buffer.concat([iv, cifrado]).toString('base64');
    }

    it('devolve o IDMCM do token gerado pelo Delphi (ANSI, um byte por caractere)', () => {
        const ticket = comoODelphiGera('1139,20260827110632052');

        expect(service.resolve(ticket)).toEqual({ idMcm: 1139 });
    });

    /**
     * Regressao: token real de producao do modulocker 1139, que o Delphi emitiu
     * em ANSI e que o decoder so-utf16le devolvia como "QRCode desconhecido".
     */
    it('resolve o token real do Delphi que dava desconhecido', () => {
        const ticket = 'VFTCA7/8zJyRmmvJx/RCv3c6TXAfoCHftaQIeSKj9EmNy4xmdi5mizhAf4kDXGFJ';

        expect(service.resolve(ticket)).toEqual({ idMcm: 1139 });
    });

    it('recusa QRCode de outro sistema, pelo dominio no conteudo', () => {
        expect(() => service.resolve('https://modulocker.com/algo')).toThrow(QrCodeNotMineError);
    });

    it('recusa token cifrado com outra chave, em vez de devolver lixo', () => {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-cbc', crypto.randomBytes(32), iv);
        cipher.setAutoPadding(false);

        const cifrado = Buffer.concat([cipher.update('4001,2026\0\0\0\0\0\0\0', 'utf16le'), cipher.final()]);
        const ticket = Buffer.concat([iv, cifrado]).toString('base64');

        expect(() => service.resolve(ticket)).toThrow(QrCodeNotMineError);
    });

    it('recusa string curta demais para carregar o IV', () => {
        expect(() => service.resolve(Buffer.from('curto').toString('base64')))
            .toThrow(QrCodeNotMineError);
    });

    it('recusa ticket vazio', () => {
        expect(() => service.resolve('')).toThrow(QrCodeNotMineError);
    });
});
