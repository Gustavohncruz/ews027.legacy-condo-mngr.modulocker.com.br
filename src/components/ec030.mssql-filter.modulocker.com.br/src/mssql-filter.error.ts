/**
 * Requisição malformada — atributo que não existe, operador que o atributo não
 * aceita, valor que não é do tipo declarado.
 *
 * É erro do cliente, e o serviço que usa o componente traduz para 400. A
 * mensagem é escrita para chegar à tela: ela diz o que foi recusado e, quando
 * cabe, o que era aceito no lugar.
 *
 * Não estende `HttpException` de propósito: o componente não depende do NestJS,
 * e amarrar o erro ao framework obrigaria quem consome a ter a mesma versão.
 */
export class MssqlFilterError extends Error {

    constructor(message: string) {
        super(message);
        this.name = 'MssqlFilterError';
    }
}
