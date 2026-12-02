import { DataSource } from 'typeorm';
import { AppBffDeliveryService } from 'src/common/services/delphi/app-bff/app-bff-delivery.service';
import { AppBffStatusService } from 'src/common/services/delphi/app-bff/app-bff-status.service';
import { senhaComoOBancoGuarda } from 'src/common/services/delphi/crypto/pickup-password';
import { createDecipheriv } from 'crypto';

/**
 * A lista de entregas em aberto da home do app, reproduzindo o
 * `SQL_TRANSACTION` do Delphi (`Model/Model.Transaction.pas`).
 *
 * ## O que precisa estar travado aqui
 *
 * Duas coisas quebram em silêncio nesta leitura:
 *
 * 1. **O recorte `STTRANSACAO IN (0,4,5,8,12,13)`.** Ampliar faz aparecer na
 *    home entrega que o produto escondeu; estreitar some com entrega válida. Nos
 *    dois casos a consulta roda e ninguém vê erro.
 * 2. **De qual coluna sai o QR e a senha.** Quando a entrega tem credencial de
 *    terceiro, os dois vêm de `CR.QRCODE`/`CR.PSW`; sem credencial, de
 *    `L.QRCODE`/`T.PSW`. Trocar isso entrega ao morador o QR de outra pessoa —
 *    e o QR sozinho abre a caixa.
 */
describe('AppBffDeliveryService', () => {
    const IDUSUARIO = 100_001;

    /** O `U.GUID` do morador e o `USER_CR.GUID` do portador: as chaves dos aparelhos. */
    const GUID_DO_MORADOR = 'a'.repeat(64);
    const GUID_DO_PORTADOR = 'b'.repeat(64);

    /** O que o `AppSecurity.getPassword` do app faz com a senha que recebe. */
    function comoOAparelhoAbre(cifrada: string, guid: string): string {
        const decipher = createDecipheriv('aes-256-ecb', Buffer.from(guid, 'hex'), null);
        decipher.setAutoPadding(false);

        return Buffer.concat([decipher.update(Buffer.from(cifrada, 'base64')), decipher.final()])
            .toString('utf8')
            .replace(/\0+$/, '');
    }

    let queries: { sql: string; parameters: unknown[] }[];

    function comLinhas(linhas: unknown[]): AppBffDeliveryService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[]) => {
                queries.push({ sql, parameters });
                return linhas;
            }),
        } as unknown as DataSource;

        return new AppBffDeliveryService(dataSource, new AppBffStatusService(dataSource));
    }

    /**
     * A consulta de versão do app roda depois da lista, e o duble devolve as
     * mesmas linhas para as duas. Quando o teste precisa de uma versão de
     * aparelho, é ela que responde a segunda chamada.
     */
    function comLinhasEVersao(linhas: unknown[], appVersion: string): AppBffDeliveryService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[]) => {
                queries.push({ sql, parameters });

                return sql.includes('APPVERSION') ? [{ APPVERSION: appVersion }] : linhas;
            }),
        } as unknown as DataSource;

        return new AppBffDeliveryService(dataSource, new AppBffStatusService(dataSource));
    }

    const entregaDireta = {
        IDTRANSACAO: 3001,
        DSMCM: 'Modulocker Portaria',
        BOX: 'A01',
        DHTRANSACAO: '2026-08-24T10:00:00.000Z',
        DTSTTRANSACAO: '2026-08-24T10:05:00.000Z',
        STTRANSACAO: 0,
        ENTREGADOR: 0,
        DELIVERYMODE: 0,
        CAHTAVALIDITYMIN: 120,
        QRCODE: 'qr-da-locacao',
        PSW: senhaComoOBancoGuarda('111111'),
        DEVICEKEY: GUID_DO_MORADOR,
        CRQRCODE: null,
        CRPSW: null,
        CRNOME: null,
    };

    const entregaComCredencial = {
        ...entregaDireta,
        ENTREGADOR: 1,
        QRCODE: 'qr-da-locacao',
        PSW: senhaComoOBancoGuarda('111111'),
        CRQRCODE: 'qr-da-credencial',
        CRPSW: senhaComoOBancoGuarda('222222'),
        DEVICEKEY: GUID_DO_PORTADOR,
        CRNOME: 'Entregador de Teste',
    };

    beforeEach(() => {
        queries = [];
    });

    describe('o recorte da consulta', () => {
        it('so traz transacao nos estados que o app enxerga', async () => {
            await comLinhas([]).readDeliveries({ userId: String(IDUSUARIO) });

            const ocorrencias = queries[0].sql.match(/STTRANSACAO IN \(0, 4, 5, 8, 12, 13\)/g);

            /** Uma por ramo da uniao: credencial de terceiro e entrega direta. */
            expect(ocorrencias).toHaveLength(2);
        });

        /**
         * Sem o `NOT IN`, a entrega com credencial apareceria duas vezes na
         * home — uma por ramo da união.
         */
        it('o ramo direto exclui o que ja saiu pelo ramo da credencial', async () => {
            await comLinhas([]).readDeliveries({ userId: String(IDUSUARIO) });

            expect(queries[0].sql).toContain('T.IDTRANSACAO NOT IN');
        });

        it('pergunta pelo usuario nos dois ramos, por parametro', async () => {
            await comLinhas([]).readDeliveries({ userId: String(IDUSUARIO) });

            expect(queries[0].sql).toContain('CR.IDUSUARIO = @0');
            expect(queries[0].sql).toContain('T.IDUSUARIODEST = @0');
            expect(queries[0].parameters).toEqual([IDUSUARIO]);
        });
    });

    describe('de onde saem o QR e a senha', () => {
        it('entrega direta usa o QR e a senha da transacao', async () => {
            const [entrega] = await comLinhas([entregaDireta]).readDeliveries({
                userId: String(IDUSUARIO),
            });

            expect(entrega.ticket).toBe('qr-da-locacao');
            expect(comoOAparelhoAbre(entrega.password, GUID_DO_MORADOR)).toBe('111111');
        });

        /** O QR sozinho abre a caixa: entregar o errado e dar acesso indevido. */
        it('entrega com credencial usa o QR e a senha do portador', async () => {
            const [entrega] = await comLinhas([entregaComCredencial]).readDeliveries({
                userId: String(IDUSUARIO),
            });

            expect(entrega.ticket).toBe('qr-da-credencial');
            expect(comoOAparelhoAbre(entrega.password, GUID_DO_PORTADOR)).toBe('222222');
        });

        it('marca o tipo diferente quando e entrega de entregador', async () => {
            const [direta] = await comLinhas([entregaDireta]).readDeliveries({
                userId: String(IDUSUARIO),
            });
            const [comCredencial] = await comLinhas([entregaComCredencial]).readDeliveries({
                userId: String(IDUSUARIO),
            });

            expect(direta.kind).toBe('1');
            expect(comCredencial.kind).toBe('4');
        });

        /**
         * Como o `TOpenTransaction.getTransaction` do Delphi: decifra com a
         * ChaveBox e recifra com o GUID do aparelho, na propria leitura.
         */
        it('a senha nao sai como esta no banco', async () => {
            const [entrega] = await comLinhas([entregaDireta]).readDeliveries({
                userId: String(IDUSUARIO),
            });

            expect(entrega.password).not.toBe(entregaDireta.PSW);
        });
    });

    describe('a validade', () => {
        it('soma a validade do condominio a data da transacao', async () => {
            const [entrega] = await comLinhas([entregaDireta]).readDeliveries({
                userId: String(IDUSUARIO),
            });

            expect(entrega.expiresAt).toBe('2026-08-24T12:00:00.000Z');
        });

        it('sem data de transacao, a validade sai vazia em vez de invalida', async () => {
            const [entrega] = await comLinhas([
                { ...entregaDireta, DHTRANSACAO: null },
            ]).readDeliveries({ userId: String(IDUSUARIO) });

            expect(entrega.expiresAt).toBe('');
        });
    });

    it('campo nulo sai como vazio, nunca nulo', async () => {
        const [entrega] = await comLinhas([
            { ...entregaDireta, DSMCM: null, QRCODE: null, PSW: null },
        ]).readDeliveries({ userId: String(IDUSUARIO) });

        expect(entrega.modulockerDescription).toBe('');
        expect(entrega.ticket).toBe('');
        expect(entrega.password).toBe('');
    });

    /**
     * O morador pode ter encomenda em mais de um condomínio na mesma lista, e o
     * nome do locker sozinho não diz em qual prédio ela está — ele iria ao
     * armário errado. O formato é o mesmo das duas plataformas.
     */
    describe('o local da encomenda', () => {
        it('sai como `Condominio - Locker`, com o separador do Delphi', async () => {
            const [entrega] = await comLinhas([
                { ...entregaDireta, DSINSTALL: 'Condominio Teste', NEWAPP: '1' },
            ]).readDeliveries({ userId: String(IDUSUARIO) });

            expect(entrega.modulockerDescription).toBe('Condominio Teste - Modulocker Portaria');
        });

        /**
         * O `NEW APP` do modulocker decidia isso no Delphi, e deixou de decidir:
         * a lista unida das duas plataformas nao ficaria coerente se metade dela
         * dependesse de um parametro por equipamento.
         */
        it('vem prefixado mesmo sem o parametro NEW APP', async () => {
            const [entrega] = await comLinhas([
                { ...entregaDireta, DSINSTALL: 'Condominio Teste', NEWAPP: '0' },
            ]).readDeliveries({ userId: String(IDUSUARIO) });

            expect(entrega.modulockerDescription).toBe('Condominio Teste - Modulocker Portaria');
        });

        it('sem instalacao no cadastro, sai so o nome do locker', async () => {
            const [entrega] = await comLinhas([
                { ...entregaDireta, DSINSTALL: null, NEWAPP: '1' },
            ]).readDeliveries({ userId: String(IDUSUARIO) });

            expect(entrega.modulockerDescription).toBe('Modulocker Portaria');
        });
    });

    /**
     * Quem escreve `MLTRANSACAO.OBS` e a plataforma nova, ao replicar a entrega
     * para ca; a leitura de la nunca trouxe a coluna de volta, e o morador via a
     * encomenda sem saber o que chegou.
     */
    describe('a descricao da encomenda', () => {
        it('volta no notes', async () => {
            const [entrega] = await comLinhas([
                { ...entregaDireta, OBS: 'OLEO MOTOR' },
            ]).readDeliveries({ userId: String(IDUSUARIO) });

            expect(entrega.notes).toBe('OLEO MOTOR');
        });

        it('sem descricao, o campo sai vazio e nunca nulo', async () => {
            const [entrega] = await comLinhas([
                { ...entregaDireta, OBS: null },
            ]).readDeliveries({ userId: String(IDUSUARIO) });

            expect(entrega.notes).toBe('');
        });
    });

    /**
     * Aparelho antigo não desenha o estado 14, e mostraria a entrega sem rótulo
     * nenhum. Quem decide é a versão de **quem pediu**, e não a do dono da lista.
     */
    describe('o estado para aparelho antigo', () => {
        const renovando = { ...entregaDireta, STTRANSACAO: 14 };

        it('aparelho anterior a 2.2.0 recebe o 14 como 4', async () => {
            const [entrega] = await comLinhasEVersao([renovando], '2.1.9')
                .readDeliveries({ userId: String(IDUSUARIO), requesterId: String(IDUSUARIO) });

            expect(entrega.status).toBe('4');
        });

        it('aparelho a partir de 2.2.0 recebe o estado como esta no banco', async () => {
            const [entrega] = await comLinhasEVersao([renovando], '2.2.0')
                .readDeliveries({ userId: String(IDUSUARIO), requesterId: String(IDUSUARIO) });

            expect(entrega.status).toBe('14');
        });

        /**
         * Sem saber quem pediu, o estado sai como está no banco: assumir
         * aparelho antigo esconderia o estado novo de quem sabe desenhá-lo.
         */
        it('sem quem pediu, nao remapeia', async () => {
            const [entrega] = await comLinhas([renovando]).readDeliveries({
                userId: String(IDUSUARIO),
            });

            expect(entrega.status).toBe('14');
        });

        it('os outros estados nunca sao remapeados', async () => {
            const [entrega] = await comLinhasEVersao([entregaDireta], '1.0.0')
                .readDeliveries({ userId: String(IDUSUARIO), requesterId: String(IDUSUARIO) });

            expect(entrega.status).toBe('0');
        });
    });

    it('usuario sem entrega devolve lista vazia', async () => {
        await expect(
            comLinhas([]).readDeliveries({ userId: String(IDUSUARIO) }),
        ).resolves.toEqual([]);
    });
});
