import { DataSource } from 'typeorm';
import { AppBffSiteDeliveryService } from 'src/common/services/delphi/app-bff/app-bff-site-delivery.service';
import { AppBffStatusService } from 'src/common/services/delphi/app-bff/app-bff-status.service';
import { senhaComoOBancoGuarda } from 'src/common/services/delphi/crypto/pickup-password';
import { createDecipheriv } from 'crypto';

/** O que o `AppSecurity.getPassword` do app faz com a senha que recebe. */
function comoOAparelhoAbre(cifrada: string, guid: string): string {
    const decipher = createDecipheriv('aes-256-ecb', Buffer.from(guid, 'hex'), null);
    decipher.setAutoPadding(false);

    return Buffer.concat([decipher.update(Buffer.from(cifrada, 'base64')), decipher.final()])
        .toString('utf8')
        .replace(/\0+$/, '');
}

/**
 * As entregas na visão de condomínio, reproduzindo o `getTransactionMCM` e o
 * `getAllTransactionMCM` do Delphi.
 *
 * ## O que precisa estar travado aqui
 *
 * 1. **O filtro da tela vai por parâmetro.** No Delphi a busca livre é
 *    concatenada no SQL — o que o síndico digita vira SQL. Aqui não.
 * 2. **O recorte por morador.** Sem ele, a tela de um morador mostraria o
 *    condomínio inteiro, com nome e endereço de todo mundo.
 * 3. **Uma entrega por linha.** A mesma entrega volta uma vez por credencial
 *    emitida, e a tela mostraria a encomenda repetida.
 */
describe('AppBffSiteDeliveryService', () => {
    const IDSITE = 'SITE-01';
    const IDUSUARIO = 100_001;

    let queries: { sql: string; parameters: unknown[] }[];

    function comLinhas(linhas: unknown[], appVersion = ''): AppBffSiteDeliveryService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[]) => {
                queries.push({ sql, parameters });

                return sql.includes('APPVERSION') ? [{ APPVERSION: appVersion }] : linhas;
            }),
        } as unknown as DataSource;

        return new AppBffSiteDeliveryService(dataSource, new AppBffStatusService(dataSource));
    }

    const entrega = {
        IDTRANSACAO: 5001,
        STTRANSACAO: 0,
        DHTRANSACAO: '2026-08-24T10:00:00.000Z',
        DTSTTRANSACAO: '2026-08-24T10:05:00.000Z',
        DHINICIO: '2026-08-24T09:58:00.000Z',
        IDMCM: 77,
        DSMCM: 'Modulocker Portaria',
        CAHTAVALIDITYMIN: 120,
        BOX: 'A01',
        BOXSIZE: 'GRANDE',
        NMUSUARIO: 'Morador de Teste',
        GUID: 'a'.repeat(64),
        PSW: senhaComoOBancoGuarda('111111'),
        QRCODE: 'qr-da-entrega',
        COMPLEMENTOS: 'BLOCO B APARTAMENTO 302',
        COMPLEMENTOS_EM_LINHAS: 'BLOCO : B\r\nAPARTAMENTO : 302',
        OBS: 'caixa grande, fragil',
    };

    beforeEach(() => {
        queries = [];
    });

    describe('o recorte', () => {
        it('a visao por morador so traz o que e dele', async () => {
            await comLinhas([]).readDeliveries({ siteId: IDSITE, userId: String(IDUSUARIO) });

            expect(queries[0].sql).toContain('T.IDUSUARIODEST = @0 OR CR.IDUSUARIO = @0');
        });

        /** A tela do condomínio não tem recorte: é assim no legado. */
        it('a visao do condominio nao restringe por morador', async () => {
            await comLinhas([]).readDeliveries({ siteId: IDSITE });

            expect(queries[0].sql).not.toContain('T.IDUSUARIODEST = @0 OR');
        });

        it('o condominio vai por parametro', async () => {
            await comLinhas([]).readDeliveries({ siteId: IDSITE });

            expect(queries[0].sql).toContain('I.IDSITE = @1');
            expect(queries[0].parameters[1]).toBe(IDSITE);
        });

        it('sem filtro, os estados sao os que as telas do sindico mostram', async () => {
            await comLinhas([]).readDeliveries({ siteId: IDSITE });

            expect(queries[0].sql).toContain('T.STTRANSACAO IN (@2, @3, @4, @5, @6, @7)');
            expect(queries[0].parameters.slice(2, 8)).toEqual([0, 4, 8, 14, 15, 16]);
        });

        it('o filtro da tela troca os estados', async () => {
            await comLinhas([]).readDeliveries({
                siteId: IDSITE,
                filter: { status: [0, 4], modulockerIds: [], boxSizes: [], search: '' },
            });

            expect(queries[0].parameters.slice(2, 4)).toEqual([0, 4]);
        });
    });

    describe('a busca livre', () => {
        it('o texto digitado nunca vira SQL', async () => {
            await comLinhas([]).readDeliveries({
                siteId: IDSITE,
                filter: {
                    status: [],
                    modulockerIds: [],
                    boxSizes: [],
                    search: "'; DROP TABLE MLTRANSACAO --",
                },
            });

            expect(queries[0].sql).not.toContain('DROP TABLE');
            expect(queries[0].parameters).toContain("%'; DROP TABLE MLTRANSACAO --%");
        });

        it('casa com nome do morador, complemento de endereco e observacao da entrega', async () => {
            await comLinhas([]).readDeliveries({
                siteId: IDSITE,
                filter: { status: [], modulockerIds: [], boxSizes: [], search: 'Maria' },
            });

            expect(queries[0].sql).toContain('U.NMUSUARIO LIKE');
            expect(queries[0].sql).toContain('CP.VLCOMPLEMENTO LIKE');
            expect(queries[0].sql).toMatch(/U\.NMUSUARIO LIKE (@\d+)[\s\S]*T\.OBS LIKE \1\b/);
        });

        /** Número procura também a entrega e a caixa, como no Delphi. */
        it('texto numerico procura tambem a entrega e a caixa', async () => {
            await comLinhas([]).readDeliveries({
                siteId: IDSITE,
                filter: { status: [], modulockerIds: [], boxSizes: [], search: '5001' },
            });

            expect(queries[0].sql).toContain('CONVERT(VARCHAR(20), T.IDTRANSACAO) LIKE');
            expect(queries[0].sql).toContain('B.TAG =');
        });

        it('texto nao numerico nao procura por caixa', async () => {
            await comLinhas([]).readDeliveries({
                siteId: IDSITE,
                filter: { status: [], modulockerIds: [], boxSizes: [], search: 'Maria' },
            });

            expect(queries[0].sql).not.toContain('B.TAG =');
        });

        it('modulocker que nao e inteiro nao entra no filtro', async () => {
            await comLinhas([]).readDeliveries({
                siteId: IDSITE,
                filter: {
                    status: [],
                    modulockerIds: ['77', 'nao-e-numero'],
                    boxSizes: [],
                    search: '',
                },
            });

            expect(queries[0].sql).toContain('MCM.IDMCM IN (@8)');
            expect(queries[0].parameters[8]).toBe(77);
        });
    });

    describe('o que volta', () => {
        it('devolve a entrega com o que so estas telas mostram', async () => {
            const [resultado] = await comLinhas([entrega]).readDeliveries({ siteId: IDSITE });

            expect(resultado).toMatchObject({
                id: '5001',
                modulockerId: '77',
                modulockerDescription: 'Modulocker Portaria',
                boxSize: 'GRANDE',
                recipientName: 'Morador de Teste',
                complements: 'BLOCO B APARTAMENTO 302',
                ticket: 'qr-da-entrega',
            });
        });

        /** O `getAllTransactionMCMADM` do Delphi: decifra com a ChaveBox e recifra com o `U.GUID`. */
        it('a senha sai cifrada com a chave do aparelho do destinatario', async () => {
            const [resultado] = await comLinhas([entrega]).readDeliveries({ siteId: IDSITE });

            expect(resultado.password).not.toBe(entrega.PSW);
            expect(comoOAparelhoAbre(resultado.password, entrega.GUID)).toBe('111111');
        });

        /** As tres listas do sindico mandam o `OBS` da transacao no Delphi. */
        it('leva o OBS da transacao em notes', async () => {
            const [resultado] = await comLinhas([entrega]).readDeliveries({ siteId: IDSITE });

            expect(resultado.notes).toBe('caixa grande, fragil');
        });

        it('sem OBS, notes sai vazio e nao nulo', async () => {
            const [resultado] = await comLinhas([{ ...entrega, OBS: null }]).readDeliveries({ siteId: IDSITE });

            expect(resultado.notes).toBe('');
        });

        /** O `ManagementOpenTransactionMCM` do Delphi: `ROTULO : VALOR`, um por linha. */
        it('no estilo em linhas, o complemento sai rotulado e um por linha', async () => {
            const [resultado] = await comLinhas([entrega]).readDeliveries({
                siteId: IDSITE, userId: String(IDUSUARIO), complementStyle: 'labelled-lines',
            });

            expect(resultado.complements).toBe('BLOCO : B\r\nAPARTAMENTO : 302');
        });

        it('a consulta monta as duas formas do complemento e traz o OBS', async () => {
            await comLinhas([]).readDeliveries({ siteId: IDSITE });

            expect(queries[0].sql).toContain("UPPER(TC.DSCOMPLEMENTO) + ' : ' + UPPER(CP.VLCOMPLEMENTO)");
            expect(queries[0].sql).toContain('T.OBS');
        });

        /**
         * O legado cifra a senha destas telas com a chave do destinatário. Sem
         * ela, o ews044 não tem como devolver o mesmo valor.
         */
        it('carrega a chave do destinatario, e nao a de quem pediu', async () => {
            const [resultado] = await comLinhas([entrega]).readDeliveries({ siteId: IDSITE });

            expect(resultado.recipientDeviceKey).toBe(entrega.GUID);
        });

        it('a data de inicio e o DHINICIO da locacao, como o Delphi, e nao a da transacao', async () => {
            const [resultado] = await comLinhas([entrega]).readDeliveries({ siteId: IDSITE });

            expect(resultado.createdAt).toBe('2026-08-24T09:58:00.000Z');
            expect(resultado.expiresAt).toBe('2026-08-24T12:00:00.000Z');
        });

        it('a mesma entrega repetida por credencial sai uma vez so', async () => {
            const resultado = await comLinhas([
                entrega,
                { ...entrega, PSW: senhaComoOBancoGuarda('222222') },
            ]).readDeliveries({ siteId: IDSITE });

            expect(resultado).toHaveLength(1);
            expect(comoOAparelhoAbre(resultado[0].password, entrega.GUID)).toBe('111111');
        });

        /** O `getAllTransactionMCMADM` do Delphi: senha crua vazia, a entrega nao entra. */
        it('a lista ADM descarta a entrega sem senha, pela primeira linha dela', async () => {
            const semSenha = { ...entrega, IDTRANSACAO: 5002, PSW: '' };
            const linhas = [entrega, semSenha, { ...semSenha, PSW: 'de-outra-credencial' }];

            const adm = await comLinhas(linhas).readDeliveries({ siteId: IDSITE, skipWithoutPassword: true });
            const outras = await comLinhas(linhas).readDeliveries({ siteId: IDSITE });

            expect(adm.map((item) => item.id)).toEqual(['5001']);
            expect(outras.map((item) => item.id)).toEqual(['5001', '5002']);
        });

        it('condominio sem entrega devolve lista vazia', async () => {
            await expect(comLinhas([]).readDeliveries({ siteId: IDSITE })).resolves.toEqual([]);
        });
    });
});
