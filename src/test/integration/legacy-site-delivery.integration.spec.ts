import { AppBffSiteDeliveryService } from 'src/common/services/delphi/app-bff/app-bff-site-delivery.service';
import { AppBffStatusService } from 'src/common/services/delphi/app-bff/app-bff-status.service';
import { createDecipheriv } from 'crypto';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    ENTREGA_A_COM_CREDENCIAL,
    ENTREGA_A_FECHADA,
    ENTREGA_B,
    ENTREGA_VIZINHA,
    GUID_MORADOR_A,
    MCM_CREDENCIAL_ID,
    MORADOR_A,
    MORADOR_B,
    SENHA_DA_TRANSACAO_A,
    SITE_CREDENCIAL,
    seedSiteDeliveries,
} from '../fixtures/legacy-site-delivery.fixture';

/**
 * As entregas na visão de condomínio, contra **MSSQL real** via Testcontainers.
 *
 * O teste de unidade prova o que a consulta *pede*; esta suíte prova o que o
 * banco *responde* — e é aqui que moram os dois pontos que o duble não alcança:
 *
 * 1. **A linha do complemento.** Ela é montada no próprio `SELECT`, com
 *    `FOR XML PATH` e `OUTER APPLY`. Um erro de agregação não lança: devolve o
 *    endereço do morador na ordem errada, trocado, ou com o mesmo nível
 *    repetido — e é o endereço que o síndico usa para saber de quem é a
 *    encomenda.
 * 2. **A entrega repetida por credencial.** O `LEFT JOIN MLCREDENCIAL` sem
 *    recorte traz uma linha por credencial emitida, e a tela mostraria a mesma
 *    encomenda duas vezes.
 */

jest.setTimeout(600_000);

/** O que o `AppSecurity.getPassword` do app faz com a senha que recebe. */
function comoOAparelhoAbre(cifrada: string, guid: string): string {
    const decipher = createDecipheriv('aes-256-ecb', Buffer.from(guid, 'hex'), null);
    decipher.setAutoPadding(false);

    return Buffer.concat([decipher.update(Buffer.from(cifrada, 'base64')), decipher.final()])
        .toString('utf8')
        .replace(/\0+$/, '');
}

describe('entregas do condominio · app do sindico (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let service: AppBffSiteDeliveryService;

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        await seedSiteDeliveries(harness.dataSource);

        service = new AppBffSiteDeliveryService(
            harness.dataSource,
            new AppBffStatusService(harness.dataSource),
        );
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    const doCondominio = (filter?: Parameters<typeof service.readDeliveries>[0]['filter']) =>
        service.readDeliveries({ siteId: SITE_CREDENCIAL, filter });

    const doMorador = (
        userId: number,
        filter?: Parameters<typeof service.readDeliveries>[0]['filter'],
    ) => service.readDeliveries({ siteId: SITE_CREDENCIAL, userId: String(userId), filter });

    describe('o recorte', () => {

        it('a tela do condominio traz as entregas abertas dele, e so dele', async () => {
            const entregas = await doCondominio();

            expect(entregas.map((entrega) => entrega.id).sort()).toEqual([
                String(ENTREGA_A_COM_CREDENCIAL),
                String(ENTREGA_B),
            ]);
        });

        it('entrega finalizada fica fora do filtro padrao', async () => {
            const entregas = await doCondominio();

            expect(entregas.map((entrega) => entrega.id))
                .not.toContain(String(ENTREGA_A_FECHADA));
        });

        it('o filtro pode pedir o estado finalizado', async () => {
            const entregas = await doCondominio({
                status: [5], modulockerIds: [], boxSizes: [], search: '',
            });

            expect(entregas.map((entrega) => entrega.id)).toEqual([String(ENTREGA_A_FECHADA)]);
        });

        it('condominio vizinho nunca aparece', async () => {
            const entregas = await doCondominio();

            expect(entregas.map((entrega) => entrega.id))
                .not.toContain(String(ENTREGA_VIZINHA));
        });

        it('a tela de um morador nao mostra a entrega do outro', async () => {
            const entregas = await doMorador(MORADOR_B);

            expect(entregas.map((entrega) => entrega.id).sort()).toEqual([
                String(ENTREGA_A_COM_CREDENCIAL),
                String(ENTREGA_B),
            ]);
        });

        /**
         * O morador B só vê a entrega do A porque tem credencial nela — é o
         * mesmo recorte do legado, e é o que dá a ele o QR de retirada.
         */
        it('a entrega de terceiro entra pela credencial de quem retira', async () => {
            const doA = await doMorador(MORADOR_A);

            expect(doA.map((entrega) => entrega.id)).toEqual([
                String(ENTREGA_A_COM_CREDENCIAL),
            ]);
        });
    });

    describe('o endereco do morador', () => {

        it('sai numa linha so, na ordem dos niveis', async () => {
            const [entrega] = await doMorador(MORADOR_A);

            expect(entrega.complements).toBe('BLOCO B APTO 302');
        });

        it('cada morador leva o proprio endereco', async () => {
            const entregas = await doCondominio();
            const doB = entregas.find((entrega) => entrega.id === String(ENTREGA_B));

            expect(doB?.complements).toBe('BLOCO C APTO 404');
        });

        /** O `ManagementOpenTransactionMCM` do Delphi: `ROTULO : VALOR`, um por linha. */
        it('no estilo em linhas, sai rotulado e um nivel por linha', async () => {
            const [entrega] = await service.readDeliveries({
                siteId: SITE_CREDENCIAL,
                userId: String(MORADOR_A),
                complementStyle: 'labelled-lines',
            });

            expect(entrega.complements).toBe('BLOCO : B\r\nAPTO : 302');
        });
    });

    describe('a observacao da entrega', () => {

        /** As tres listas do sindico mandam o `OBS` da transacao no Delphi. */
        it('sai em notes, como o OBS da transacao', async () => {
            await harness.dataSource.query(
                `UPDATE MLTRANSACAO SET OBS = 'caixa grande, fragil' WHERE IDTRANSACAO = ${ENTREGA_A_COM_CREDENCIAL}`,
            );

            const [entrega] = await doMorador(MORADOR_A);

            expect(entrega.notes).toBe('caixa grande, fragil');
        });
    });

    describe('a entrega repetida por credencial', () => {

        it('sai uma vez so na tela do condominio', async () => {
            const entregas = await doCondominio();
            const repetida = entregas
                .filter((entrega) => entrega.id === String(ENTREGA_A_COM_CREDENCIAL));

            expect(repetida).toHaveLength(1);
        });
    });

    describe('o que a tela mostra', () => {

        it('leva modulocker, caixa, tamanho e destinatario', async () => {
            const [entrega] = await doMorador(MORADOR_A);

            expect(entrega).toMatchObject({
                modulockerId: String(MCM_CREDENCIAL_ID),
                modulockerDescription: 'PORTARIA',
                box: '11',
                boxSize: 'PEQUENA',
                recipientName: 'MORADOR A',
                recipientDeviceKey: GUID_MORADOR_A,
            });
        });

        /**
         * Com QR na locação, senha e QR são os da transação. A senha sai como o
         * `getAllTransactionMCMADM` do Delphi a entrega: decifrada com a ChaveBox
         * e recifrada com o `U.GUID` do destinatário.
         */
        it('a senha e o QR saem da locacao quando ela tem QR', async () => {
            const [entrega] = await doMorador(MORADOR_A);

            expect(entrega.ticket).toBe('qr-da-locacao-a');
            expect(comoOAparelhoAbre(entrega.password, GUID_MORADOR_A)).toBe(SENHA_DA_TRANSACAO_A);
        });

        /** O `createdAt` e o `L.DHINICIO` da locação, como no Delphi. */
        it('a validade soma os minutos do condominio a data da transacao', async () => {
            const [entrega] = await doMorador(MORADOR_A);

            expect(entrega.expiresAt).toBe('2026-08-24T12:00:00.000Z');
            expect(entrega.createdAt).toBe('2026-08-24T10:00:00.000Z');
        });
    });

    describe('a busca livre', () => {

        it('acha pelo nome do morador', async () => {
            const entregas = await doCondominio({
                status: [], modulockerIds: [], boxSizes: [], search: 'MORADOR B',
            });

            expect(entregas.map((entrega) => entrega.id)).toEqual([String(ENTREGA_B)]);
        });

        it('acha pelo complemento do endereco', async () => {
            const entregas = await doCondominio({
                status: [], modulockerIds: [], boxSizes: [], search: '404',
            });

            expect(entregas.map((entrega) => entrega.id)).toEqual([String(ENTREGA_B)]);
        });

        it('acha por uma palavra da observacao da entrega', async () => {
            await harness.dataSource.query(
                `UPDATE MLTRANSACAO SET OBS = 'geladeira embalada' WHERE IDTRANSACAO = ${ENTREGA_B}`,
            );

            const entregas = await doCondominio({
                status: [], modulockerIds: [], boxSizes: [], search: 'geladeira',
            });

            expect(entregas.map((entrega) => entrega.id)).toEqual([String(ENTREGA_B)]);
        });

        it('acha pela caixa quando o texto e numero', async () => {
            const entregas = await doCondominio({
                status: [], modulockerIds: [], boxSizes: [], search: '12',
            });

            expect(entregas.map((entrega) => entrega.id)).toEqual([String(ENTREGA_B)]);
        });

        /** O que o síndico digita é dado, e não SQL. */
        it('texto com aspas e comando nao quebra nem apaga nada', async () => {
            const entregas = await doCondominio({
                status: [],
                modulockerIds: [],
                boxSizes: [],
                search: "'; DROP TABLE MLTRANSACAO --",
            });

            expect(entregas).toEqual([]);
            await expect(doCondominio()).resolves.toHaveLength(2);
        });

        it('filtra por tamanho de caixa', async () => {
            const entregas = await doCondominio({
                status: [], modulockerIds: [], boxSizes: ['GRANDE'], search: '',
            });

            expect(entregas.map((entrega) => entrega.id)).toEqual([String(ENTREGA_B)]);
        });
    });

    describe('o estado para aparelho antigo', () => {

        /**
         * O morador B está em 2.1.0, e é a versão de **quem pediu** que decide.
         * Aqui nenhuma entrega está em 14, então o que se prova é que a leitura
         * da versão não altera o que já estava certo.
         */
        it('a versao de quem pediu nao mexe nos outros estados', async () => {
            const entregas = await service.readDeliveries({
                siteId: SITE_CREDENCIAL,
                requesterId: String(MORADOR_B),
            });

            expect(entregas.map((entrega) => entrega.status).sort()).toEqual(['0', '4']);
        });
    });
});
