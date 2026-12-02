import { DataSource } from 'typeorm';
import { AppBffActivationService } from 'src/common/services/delphi/app-bff/app-bff-activation.service';

/**
 * O morador que já existe entrando num modulocker novo — o `AddUserToMCM` do
 * Delphi.
 *
 * ## O que precisa estar travado
 *
 * **Não manda SMS.** O morador já está logado; o código pertence ao cadastro, e
 * não à entrada num condomínio a mais. Disparar um aqui faria o app mostrar a
 * tela de confirmação de código no meio de um fluxo que não a tem.
 *
 * **O endereço e os complementos vazios ficam prontos.** No legado o endereço é
 * por (usuário, modulocker) e é nele que torre e apartamento penduram; sem as
 * linhas vazias, o `PUT clientUserApp` seguinte não acha o que atualizar.
 *
 * **Apontar duas vezes para o mesmo QRCode não duplica nada.** O vínculo é
 * reaproveitado, e a resposta diz que ele já existia.
 */
describe('AppBffActivationService.addToMcm', () => {

    const PHONE = '5511999990001';
    const IDMCM = 4001;
    const IDUSUARIO = 1731;
    const IDGRUPO = 77;

    function montar(jaVinculado: boolean) {
        const executadas: { sql: string; parameters: unknown[] }[] = [];

        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[] = []) => {
                executadas.push({ sql, parameters });

                if (sql.includes('GRUS.IDGRUPOUSUARIO'))
                    return [{
                        IDGRUPOUSUARIO: IDGRUPO, IDCIDADE: 1, LOGRADOURO: 'RUA NATAL',
                        NUMERO: '275', BAIRRO: 'VILA BERTIOGA', CEP: '03186030',
                        APROVACAOAUTOMATICA: 1,
                    }];

                if (sql.includes('FROM MLGRUPOUSUARIO_MLUSUARIO'))
                    return jaVinculado ? [{ IDUSUARIO }] : [];

                if (sql.includes('FROM MLUSUARIO_MLENDERECO')) return [{ IDENDERECO: 555 }];

                return [];
            }),
        } as unknown as DataSource;

        const sms = { sendActivationToken: jest.fn() } as any;

        const userIdentity = {
            ensureByPhone: jest.fn(async () => ({
                idUsuario: IDUSUARIO,
                uuidUsuario: 'uuid',
                guid: 'a'.repeat(64),
                reused: true,
            })),
            accountOwnerOf: jest.fn(async () => 0),
        } as any;

        return {
            service: new AppBffActivationService(dataSource, sms, userIdentity, { record: jest.fn() } as any),
            executadas,
            sms,
            userIdentity,
        };
    }

    it('devolve o IDUSUARIO e a chave do morador', async () => {
        const { service } = montar(false);

        await expect(service.addToMcm({ phone: PHONE, idMcm: IDMCM })).resolves.toEqual({
            idUsuario: IDUSUARIO,
            guid: 'a'.repeat(64),
            alreadyLinked: false,
        });
    });

    it('nao manda SMS: o morador ja esta logado', async () => {
        const { service, sms } = montar(false);

        await service.addToMcm({ phone: PHONE, idMcm: IDMCM });

        expect(sms.sendActivationToken).not.toHaveBeenCalled();
    });

    it('cria o vinculo com o grupo daquele modulocker', async () => {
        const { service, executadas } = montar(false);

        await service.addToMcm({ phone: PHONE, idMcm: IDMCM });

        const insercao = executadas.find((query) => query.sql.includes('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO'));

        expect(insercao?.parameters?.[0]).toBe(IDGRUPO);
        expect(insercao?.parameters?.[1]).toBe(IDUSUARIO);
    });

    it('quem ja estava no modulocker volta marcado, sem duplicar o vinculo', async () => {
        const { service, executadas } = montar(true);

        const resultado = await service.addToMcm({ phone: PHONE, idMcm: IDMCM });

        expect(resultado.alreadyLinked).toBe(true);
        expect(executadas.some((query) => query.sql.includes('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO'))).toBe(false);
    });

    /** A chave da plataforma nova vai junto, para o legado adotar se nao tiver. */
    it('leva a chave de dados oferecida para a identidade', async () => {
        const { service, userIdentity } = montar(false);
        const daPlataforma = 'c'.repeat(64);

        await service.addToMcm({ phone: PHONE, idMcm: IDMCM, guid: daPlataforma });

        expect(userIdentity.ensureByPhone).toHaveBeenCalledWith({ phone: PHONE, guid: daPlataforma });
    });

    /**
     * O mesmo telefone tem no legado uma linha por destinatario. Sem o
     * `IDUSUARIO` da conta, o vinculo caia na linha mais nova, que nao e a que
     * o app carrega, e o condominio nao aparecia para ele.
     */
    it('o vinculo vai para o IDUSUARIO da conta da plataforma nova', async () => {
        const { service, userIdentity } = montar(false);
        userIdentity.accountOwnerOf.mockResolvedValue(IDUSUARIO);

        await service.addToMcm({ phone: PHONE, idMcm: IDMCM });

        expect(userIdentity.accountOwnerOf).toHaveBeenCalledWith(PHONE);
        expect(userIdentity.ensureByPhone).toHaveBeenCalledWith({ phone: PHONE, guid: undefined, idUsuario: IDUSUARIO });
    });
});
