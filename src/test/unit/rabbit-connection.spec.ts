import { Logger } from '@nestjs/common';
import { Channel, ConsumeMessage } from 'amqplib';
import { rabbitRpcErrorHandler } from 'src/common/constants/rabbit-connection';

describe('erro no RPC do RabbitMQ', () => {

    const msg = { fields: { exchange: 'legacy.modulocker.settings', routingKey: 'legacy.modulocker.settings' } } as unknown as ConsumeMessage;

    let erro: jest.SpyInstance;

    beforeEach(() => {
        erro = jest.spyOn(Logger, 'error').mockImplementation(() => undefined);
        jest.spyOn(Logger, 'warn').mockImplementation(() => undefined);
    });

    afterEach(() => jest.restoreAllMocks());

    it('registra o erro real e descarta a mensagem', () => {

        const channel = { nack: jest.fn() } as unknown as Channel;

        rabbitRpcErrorHandler(channel, msg, new Error('Channel closed'));

        expect(erro).toHaveBeenCalledWith(
            'Falha no RPC legacy.modulocker.settings/legacy.modulocker.settings -> Channel closed',
            expect.any(String),
            'RabbitRPC',
        );
        expect(channel.nack).toHaveBeenCalledWith(msg, false, false);
    });

    it('com o canal já fechado, o nack que falha não derruba o handler', () => {

        const channel = { nack: jest.fn(() => { throw new Error('Channel closed'); }) } as unknown as Channel;

        expect(() => rabbitRpcErrorHandler(channel, msg, { code: 500 })).not.toThrow();
        expect(erro).toHaveBeenCalledWith(expect.stringContaining('{"code":500}'), undefined, 'RabbitRPC');
    });
});
