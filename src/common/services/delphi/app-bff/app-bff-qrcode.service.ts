import { Injectable, Logger } from "@nestjs/common";
import * as crypto from "crypto";
import { chaveBoxDelphi } from "../crypto/chave-box";
import { AppQrCodeResolveResult } from "src/components/ec016.message.bus.modulocker.com.br/ews027/modulocker/qrcode.interface";

/** O QRCode nao e deste parque, ou nao e um QRCode de cadastro. */
export class QrCodeNotMineError extends Error {}

/**
 * O QRCode de cadastro exibido na tela do modulocker.
 *
 * E o caminho de volta do `ModulockerService.processKeepAlive`, que e quem
 * monta o token: `IDMCM,timestamp` em UTF-16LE, preenchido com NUL ate multiplo
 * de 16 bytes, cifrado em `aes-256-cbc` sem padding automatico, com o IV
 * aleatorio **na frente** do buffer, tudo em Base64. Qualquer um desses
 * detalhes fora do lugar devolve lixo em vez de erro, e por isso o resultado e
 * conferido antes de sair.
 *
 * **O carimbo de tempo nao e conferido.** No Delphi
 * (`TIDMCMFROMTOKEN.IDMCMFromToken`) so o `IDMCM` e lido, e o QRCode fica dias
 * na tela do equipamento — passar a expira-lo deixaria de fora justamente o
 * morador que chega depois.
 */
@Injectable()
export class AppBffQrCodeService {

    private readonly logger = new Logger(AppBffQrCodeService.name);

    /** O IV vai embutido na frente do payload, com o tamanho de bloco do AES. */
    private static readonly IV_LENGTH = 16;

    /**
     * Guarda contra a camera apontada para outro QRCode.
     *
     * O do modulocker nunca contem texto legivel; um endereco do dominio e
     * sinal de que o morador leu um cartaz, um adesivo de porta ou o QRCode de
     * outro sistema. Recusar aqui e o que evita o cadastro comecar preso a um
     * `IDMCM` que nao existe.
     */
    private static readonly FOREIGN_MARK = 'modulocker.com';

    resolve(ticket: string): AppQrCodeResolveResult {

        if (!ticket) throw new QrCodeNotMineError('QRCode vazio');

        if (ticket.includes(AppBffQrCodeService.FOREIGN_MARK))
            throw new QrCodeNotMineError('QRCode de outro sistema');

        const idMcm = this.readIdMcm(ticket);

        if (!idMcm) throw new QrCodeNotMineError('QRCode nao decifra com a ChaveBox');

        return { idMcm };
    }

    /**
     * Devolve `0` quando o token nao e desta plataforma.
     *
     * Decifrar com a chave errada nao lanca: sai lixo. Por isso quem decide e o
     * formato do texto de volta — `IDMCM,timestamp` com um inteiro positivo na
     * frente —, e nao a ausencia de excecao.
     */
    private readIdMcm(ticket: string): number {

        try {

            const payload = Buffer.from(ticket, 'base64');

            if (payload.length <= AppBffQrCodeService.IV_LENGTH) return 0;

            const iv = payload.subarray(0, AppBffQrCodeService.IV_LENGTH);
            const encrypted = payload.subarray(AppBffQrCodeService.IV_LENGTH);

            /**
             * `chaveBoxDelphi()` no ponto de uso, como o `chave-box.ts` pede:
             * o buffer da chave nao pode ser retido em campo do service.
             */
            const decipher = crypto.createDecipheriv('aes-256-cbc', chaveBoxDelphi(), iv);
            decipher.setAutoPadding(false);

            const plain = Buffer.concat([decipher.update(encrypted), decipher.final()]);

            /**
             * O token pode vir de dois emissores durante a migracao: o Node
             * (`processKeepAlive`, que cifra em `utf16le`) e o Delphi ainda no
             * ar, que escreve a string em **ANSI**, um byte por caractere. O
             * conteudo e `IDMCM,timestamp` nos dois; le-se com o encoding que
             * devolver um `IDMCM` inteiro positivo, e nao um so — senao o QRCode
             * gerado pelo Delphi (ASCII lido como utf16le) vira lixo e o
             * cadastro do morador para com "QRCode desconhecido".
             */
            for (const encoding of ['utf16le', 'latin1'] as const) {

                const text = plain.toString(encoding).replace(/\0+$/, '');
                const idMcm = Number(text.split(',')[0]);

                if (Number.isInteger(idMcm) && idMcm > 0) return idMcm;
            }

            return 0;

        } catch (error) {

            this.logger.debug(`QRCode ilegivel para a ChaveBox -> ${error?.message}`);

            return 0;
        }
    }
}
