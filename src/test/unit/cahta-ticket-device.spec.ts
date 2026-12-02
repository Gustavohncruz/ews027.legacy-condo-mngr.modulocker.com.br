import * as crypto from 'crypto';
import { CahtaTicketService } from 'src/common/services/cahta-ticket/cahta-ticket.service';
import {
    ADMIN_TICKET_ALL_DAY_LONG,
    ADMIN_TICKET_DEVICE,
    ADMIN_TICKET_DOIT_ADDRESS,
    AdminTicketCommand,
    CAHTA_QRCODE_CONN_ID,
} from 'src/common/constants/admin-ticket.constants';
import {
    CONN_ID_DO_EQUIPAMENTO,
    SEED_DO_EQUIPAMENTO,
    UID_DO_EQUIPAMENTO,
    IV_DO_EQUIPAMENTO,
    TAMANHO_DO_CABECALHO_CBSP,
    QRCODE_DO_EQUIPAMENTO,
    TICKET_DO_FORMATO_ANTIGO,
    chaveCompartilhada,
    ivDinamico,
    decifra,
    comoOEquipamentoLe,
} from 'src/test/support/cahta-equipamento';

describe('O ticket cahta lido como o equipamento le', () => {

    const servico = new CahtaTicketService();

    /** A validade que a operacao configura; o ticket tem de morrer com ela. */
    const expiraEm = new Date(Date.now() + 30 * 60_000);

    function ticketDeGestao(command: string, doIt: Record<string, unknown>) {
        return servico.generate({
            connID: CAHTA_QRCODE_CONN_ID,
            deviceSeed: ADMIN_TICKET_DEVICE.seed,
            ticketUid: '00000000AE11',
            deviceId: ADMIN_TICKET_DEVICE.deviceId,
            userUid: ADMIN_TICKET_DEVICE.userUid,
            secretMask: ADMIN_TICKET_DEVICE.secretMask,
            appSeed: ADMIN_TICKET_DEVICE.appSeed,
            phoneUid: ADMIN_TICKET_DEVICE.phoneUid,
            pwdHash: '',
            accessCount: 1,
            passwordTimeout: 50,
            passwordTryCount: 3,
            datetimeStart: new Date().toISOString(),
            datetimeEnd: expiraEm.toISOString(),
            dailyRestriction: ADMIN_TICKET_ALL_DAY_LONG,
            sessionTime: 0,
            doItAddress: ADMIN_TICKET_DOIT_ADDRESS,
            doItType: command,
            doItContent: JSON.stringify(doIt),
            ack: 1,
            seq: 2,
            timeZone: -3,
        });
    }

    /**
     * O fiador de todo o resto: o decodificador acima le um QR Code que saiu do
     * aparelho de verdade. Sem este teste, os outros so provariam que o servico
     * concorda consigo mesmo.
     */
    it('le o QR Code capturado do equipamento', () => {

        const ticket = comoOEquipamentoLe(QRCODE_DO_EQUIPAMENTO);

        expect(ticket.deviceUid).toBe('1373137313');
        expect(ticket.userUid).toBe('13f1d90753');
        expect(ticket.secretMask).toBe('0900');
        expect(ticket.appSeed).toBe('4e5570465541746a3464787344617334');
        expect(ticket.accessCount).toBe(99);
        expect(ticket.doitAddress).toBe(1);
        expect(ticket.doitId).toBe(0x61);
        expect(ticket.doit).toMatchObject({ iDMCM: 1112, iDBOX: 20 });
    });

    /**
     * O fim da janela diaria e exclusivo no equipamento (`minuto >= fim` recusa,
     * `CahtaTicket::validateTimeRestrictions`). O `AccessLayer` de producao
     * gravou o dia inteiro como 00:00-24:00: com 23:50 o aparelho recusaria nos
     * ultimos dez minutos do dia.
     */
    it('o QR Code capturado libera o dia inteiro: 00:00 ate 24:00', () => {

        const { janelaDiaria } = comoOEquipamentoLe(QRCODE_DO_EQUIPAMENTO);

        expect(janelaDiaria).toEqual(Array(7).fill([0, 240]).flat());
    });

    it('o dia inteiro que o servico gera e o mesmo do QR Code capturado', async () => {

        const { ticket } = await ticketDeGestao(AdminTicketCommand.ADMIN_COLLECT, { box: 38 });

        expect(comoOEquipamentoLe(ticket).janelaDiaria)
            .toEqual(comoOEquipamentoLe(QRCODE_DO_EQUIPAMENTO).janelaDiaria);
    });

    /**
     * O contraprova: um ticket emitido em producao pelo empacotamento anterior.
     *
     * Ele nasceu do mesmo servico e do mesmo `DoIt`, e o aparelho recusa antes
     * de olhar o conteudo — o tipo do CBSP nem chega a bater, porque a chave da
     * camada externa saia de outro calculo. Se um dia este teste passar, o
     * formato regrediu.
     */
    it('recusa o que o empacotamento anterior emitia', () => {

        expect(() => comoOEquipamentoLe(TICKET_DO_FORMATO_ANTIGO)).toThrow();
    });

    it('o menu de operacao do gestor abre no equipamento', async () => {

        const { ticket } = await ticketDeGestao(AdminTicketCommand.ADMIN_MENU, {
            serialNumber: 'MCM0001',
            expiresAt: expiraEm.toISOString(),
            transaction: 'C92F2E46415036A35D8351881DB094F8',
            admin: '0A1B2C3D-4E5F-6071-8293-A4B5C6D7E8F9',
        });

        const lido = comoOEquipamentoLe(ticket);

        expect(lido.doitId).toBe(0x70);
        expect(lido.doit).toMatchObject({ serialNumber: 'MCM0001' });
    });

    it.each([
        ['a coleta', AdminTicketCommand.ADMIN_COLLECT, 0x71],
        ['a adicao de item', AdminTicketCommand.ADMIN_APPEND, 0x72],
        ['a resolucao de porta', AdminTicketCommand.ADMIN_BOX_RESOLVE, 0x73],
    ])('%s abre no equipamento', async (_nome, command, esperado) => {

        const { ticket } = await ticketDeGestao(command, {
            serialNumber: 'MCM0001',
            expiresAt: expiraEm.toISOString(),
            transaction: 'C92F2E46415036A35D8351881DB094F8',
            box: 38,
        });

        const lido = comoOEquipamentoLe(ticket);

        expect(lido.doitId).toBe(esperado);
        expect(lido.doit).toMatchObject({ transaction: 'C92F2E46415036A35D8351881DB094F8', box: 38 });
    });

    it('a credencial do sindico abre no equipamento', async () => {

        const { ticket } = await ticketDeGestao(AdminTicketCommand.MANAGER_OPEN, {
            IDMCM: 1112,
            IDUSUARIO: 1566,
            PROFILE: 2,
        });

        const lido = comoOEquipamentoLe(ticket);

        expect(lido.doitId).toBe(0x66);
        expect(lido.doit).toEqual({ IDMCM: 1112, IDUSUARIO: 1566, PROFILE: 2 });
    });

    /**
     * O ticket vale enquanto a operacao vale. O equipamento so confere a
     * expiracao — relogio atrasado no parque nao pode derrubar um QR legitimo —,
     * e era justamente ai que um minuto fixo matava a credencial na tela.
     */
    it('expira quando a operacao expira', async () => {

        const { ticket } = await ticketDeGestao(AdminTicketCommand.ADMIN_COLLECT, {
            transaction: 'C92F2E46415036A35D8351881DB094F8',
        });

        const lido = comoOEquipamentoLe(ticket);

        expect(lido.expiraEm.getTime()).toBeCloseTo(
            Math.floor(expiraEm.getTime() / 1000) * 1000, -2,
        );
        expect(lido.expiraEm.getTime()).toBeGreaterThan(Date.now() + 25 * 60_000);
    });

    /**
     * A magic word e o unico campo calculado, e o calculo leva a senha padrao.
     * Com `pwdHash` vazio ela sai de uma senha vazia, e o firmware que a confere
     * trata o ticket como adulterado.
     */
    it('assina a magic word com a senha padrao', async () => {

        const { ticket } = await ticketDeGestao(AdminTicketCommand.ADMIN_COLLECT, {
            transaction: 'C92F2E46415036A35D8351881DB094F8',
        });

        const lido = comoOEquipamentoLe(ticket);
        const bruto = Buffer.from(ticket, 'base64');
        const semente = bruto[2 + bruto.readUInt16LE(0)];
        const cbsp = decifra(
            bruto.subarray(2, 2 + bruto.readUInt16LE(0)),
            chaveCompartilhada(CONN_ID_DO_EQUIPAMENTO),
            ivDinamico(CONN_ID_DO_EQUIPAMENTO, semente),
        );
        const tamanhoDoCbmp = cbsp.readUInt16LE(TAMANHO_DO_CABECALHO_CBSP);
        const claro = decifra(
            cbsp.subarray(
                TAMANHO_DO_CABECALHO_CBSP + 2,
                TAMANHO_DO_CABECALHO_CBSP + 2 + Math.ceil(tamanhoDoCbmp / 16) * 16,
            ),
            SEED_DO_EQUIPAMENTO,
            IV_DO_EQUIPAMENTO,
        );

        expect(lido.magicWord).toBe(
            magicWordEsperada(
                claro.subarray(1, 3),
                UID_DO_EQUIPAMENTO,
                Buffer.from(ADMIN_TICKET_DEVICE.userUid, 'hex'),
            ),
        );
    });

    it('o proprio decode devolve o que o generate montou', async () => {

        const { ticket } = await ticketDeGestao(AdminTicketCommand.ADMIN_COLLECT, {
            transaction: 'C92F2E46415036A35D8351881DB094F8',
            box: 38,
        });

        const lido = await servico.decode({
            ticket,
            connID: CAHTA_QRCODE_CONN_ID,
            deviceSeed: ADMIN_TICKET_DEVICE.seed,
        });

        expect(lido.deviceId).toBe(ADMIN_TICKET_DEVICE.deviceId);
        expect(lido.appSeed.toLowerCase()).toBe(ADMIN_TICKET_DEVICE.appSeed.toLowerCase());
        expect(JSON.parse(lido.doItContent)).toMatchObject({ box: 38 });
    });
});

/** O `magic_word_generate` com o MD5 de `1234`, que e a senha padrao. */
function magicWordEsperada(rand: Buffer, deviceUid: Buffer, userUid: Buffer): string {
    const entrada = Buffer.alloc(32, 0xff);
    let offset = 0;

    rand.copy(entrada, offset); offset += rand.length;
    deviceUid.copy(entrada, offset); offset += deviceUid.length;
    userUid.copy(entrada, offset); offset += userUid.length;
    Buffer.from('8d969eef6ecad3c29a3a629280e686cf', 'hex').copy(entrada, offset);

    const cipher = crypto.createCipheriv(
        'aes-256-cbc',
        Buffer.from('724fb10e70e30f67091f785a7a89968b5cf7a4c8c0964f725383250e6a7088ec', 'hex'),
        Buffer.from('30b32198fb9b4e8114b329c1e2f7d00b', 'hex'),
    );
    cipher.setAutoPadding(false);

    const cifrado = Buffer.concat([cipher.update(entrada), cipher.final()]);

    return crypto.createHash('sha256').update(cifrado).digest().subarray(0, 10).toString('hex');
}
