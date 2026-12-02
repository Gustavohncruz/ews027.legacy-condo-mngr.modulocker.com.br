import { PATTERN_METADATA } from '@nestjs/microservices/constants';
import { BusAppBffController } from 'src/common/mb-controllers/app-bff/app-bff.controller';
import { MessageBusServicesName } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-services';

/**
 * Todo canal `ews027_appBff*` tem um handler, e nenhum handler responde pelo
 * canal de outro.
 *
 * ## Por que isto existe
 *
 * O `@MessagePattern` fica na linha acima do metodo, e inserir um handler novo
 * logo antes de outro empilha o decorator do vizinho no recem-chegado. O Nest
 * **sobrescreve** a metadata nesse caso — o de baixo ganha — entao o canal do
 * handler antigo fica sem dono e o novo atende no lugar dele.
 *
 * Foi o que aconteceu ao acrescentar o cancelamento: a renovacao perdeu o canal
 * dela, e quem pedia renovacao caia no cancelamento. Nada acusou — compilou,
 * os testes de cada servico passaram, e o sintoma so apareceu no ambiente como
 * um `no matching message handler` do lado de quem chamava.
 *
 * **Contar decorators no fonte nao pega**: o defeito e a metadata sobrescrita,
 * e nao um padrao a mais. O que pega e perguntar de cada canal quem o atende.
 */
describe('BusAppBffController · os canais', () => {

    const donos = new Map<string, string[]>();

    for (const nome of Object.getOwnPropertyNames(BusAppBffController.prototype)) {

        if (nome === 'constructor') continue;

        const padroes = (Reflect.getMetadata(
            PATTERN_METADATA,
            BusAppBffController.prototype[nome],
        ) ?? []) as { cmd?: string }[];

        for (const padrao of padroes) {
            const cmd = String(padrao?.cmd ?? '');
            donos.set(cmd, [...(donos.get(cmd) ?? []), nome]);
        }
    }

    const canais = Object.getOwnPropertyNames(MessageBusServicesName)
        .filter((nome) => nome.startsWith('ews027_appBff'))
        .map((nome) => ({ nome, cmd: (MessageBusServicesName as never)[nome] as string }));

    it('todo canal do app-BFF tem um handler', () => {
        const orfaos = canais.filter((c) => !donos.has(c.cmd)).map((c) => c.nome);

        expect(orfaos).toEqual([]);
    });

    it('nenhum canal tem dois donos', () => {
        const repetidos = [...donos.entries()]
            .filter(([, nomes]) => nomes.length > 1)
            .map(([cmd, nomes]) => `${cmd}: ${nomes.join(', ')}`);

        expect(repetidos).toEqual([]);
    });
});
