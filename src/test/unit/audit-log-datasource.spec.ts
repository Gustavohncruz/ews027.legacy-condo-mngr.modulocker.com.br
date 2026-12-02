import { getDataSourceToken } from '@nestjs/typeorm';
import { AuditLogProducerModule } from 'src/components/ec022.audit-log.modulocker.com.br';
import { DatabaseConnection } from 'src/common/constants/database-con-names';

/**
 * O `AuditLogSubscriber` precisa da conexao que **este** servico registra.
 *
 * Este servico registra a conexao com nome (`DatabaseConnection.Legacy`) e nao
 * declara nenhuma padrao. O `@InjectDataSource()` do construtor resolve sempre o
 * token da padrao, e por isso o subscriber vem por fabrica, com o token
 * escolhido a partir de `dataSourceName`.
 *
 * Sem isso a aplicacao **nao sobe** — `Nest can't resolve dependencies of the
 * AuditLogSubscriber` —, e o `yarn build` passa igual: a falha e de injecao, em
 * tempo de boot. O CI nao sobe a aplicacao, e foi assim que o defeito chegou ao
 * cluster de dev.
 */
describe('a conexao do audit log', () => {

    const modulo = (dataSourceName?: string) =>
        AuditLogProducerModule.forRoot({
            serviceName: 'ews027',
            entities: [],
            ...(dataSourceName ? { dataSourceName } : {}),
        });

    const subscriber = (dataSourceName?: string) =>
        modulo(dataSourceName).providers?.find(
            (provider) =>
                typeof provider === 'object'
                && 'inject' in provider
                && Array.isArray(provider.inject),
        ) as { inject: unknown[] } | undefined;

    it('o subscriber pede a conexao nomeada, e nao a padrao', () => {
        const alvo = subscriber(DatabaseConnection.Legacy);

        expect(alvo).toBeDefined();
        expect(alvo?.inject[0]).toBe(getDataSourceToken(DatabaseConnection.Legacy));
        expect(alvo?.inject[0]).not.toBe(getDataSourceToken());
    });

    it('sem nome, continua a conexao padrao — quem ja usava nao muda', () => {
        expect(subscriber()?.inject[0]).toBe(getDataSourceToken());
    });
});
