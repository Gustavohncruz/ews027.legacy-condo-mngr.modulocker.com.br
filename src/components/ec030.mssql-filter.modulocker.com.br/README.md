# ec030 — mssql-filter

Filtro, busca e ordenação declarativos para **SQL Server**, com o **mesmo contrato de requisição do ec025**.

> O ec025 é PostgreSQL: `tsvector`, `pg_trgm`, `unaccent` e índice materializado alimentado por BullMQ. Em base SQL Server — o legado do Delphi — nada disso existe, e o índice seria sempre uma cópia defasada de uma base que muda por fora da aplicação. Este componente mantém o **contrato** e troca o motor: a consulta vai direto na base, no momento em que a tela pergunta.

---

## O que ele faz, e o que não faz

Recebe `{ query, filters, not, order, limit, offset }` e devolve `WHERE`, `ORDER BY` e a lista de parâmetros posicionais (`@0`, `@1`, …) do driver do MSSQL.

**Não executa nada.** Quem monta `FROM`, `JOIN` e paginação é o serviço, que é quem conhece a consulta. O componente cuida da parte que erra: validar o que o cliente mandou, converter os valores e nunca deixar um deles chegar ao SQL.

Diferenças em relação ao ec025, que o `describe()` anuncia para a tela:

| | ec025 (Postgres) | ec030 (SQL Server) |
|---|---|---|
| `query` | full-text com ranking | `LIKE` sobre as colunas declaradas |
| `fuzzy` | trigram | **não existe** — pedido com `fuzzy: true` é recusado |
| `rank` | `ts_rank_cd` | não há; a ordem é por coluna |
| filtros | `@SearchableFilter` na entidade | catálogo declarado por consulta |

O catálogo é declarado por **consulta**, e não por entidade, porque a listagem que ele serve é um join sobre oito tabelas do legado — as colunas não moram numa entidade só.

---

## Uso

```ts
import { MssqlFilterCompiler, MssqlFilterSpec } from 'ec030.mssql-filter.modulocker.com.br/src';

const SPEC: MssqlFilterSpec = {
    attributes: [
        { as: 'condoId',   column: 'I.UUIDINSTALL', type: 'keyword', operators: ['eq', 'in'], label: 'Condomínio' },
        { as: 'state',     column: 'T.STTRANSACAO', type: 'enum',    operators: ['eq', 'in'],
          enumValues: [0, 4, 5, 13], label: 'Estado', orderable: true },
        { as: 'createdAt', column: 'T.DHTRANSACAO', type: 'date',    operators: ['gte', 'lte', 'between'],
          label: 'Criada em', orderable: true },
        { as: 'recipient', column: 'U.NMUSUARIO',   type: 'text',    operators: ['like'], label: 'Destinatário' },
    ],
    text: [
        { column: 'U.NMUSUARIO',   match: 'prefix' },
        { column: 'T.IDTRANSACAO', match: 'number' },
    ],
    defaultOrder: { column: 'T.DHTRANSACAO', direction: 'desc' },
    tiebreak:     { column: 'T.IDTRANSACAO', direction: 'desc' },
    maxLimit: 200,
};

const compiler = new MssqlFilterCompiler(SPEC);

// O escopo do servidor entra como parâmetro semente: os placeholders do filtro
// continuam a numeração a partir dele.
const compiled = compiler.compile(request, [idInstall]);

const rows = await dataSource.query(`
    SELECT ...
    FROM MLTRANSACAO T WITH(NOLOCK)
    ...
    WHERE T.IDINSTALL = @0 AND (${compiled.where})
    ORDER BY ${compiled.orderBy}
    OFFSET ${compiled.offset} ROWS FETCH NEXT ${compiled.limit} ROWS ONLY
`, compiled.params);
```

`compiler.describe()` devolve o catálogo pronto para a tela montar os controles: atributos, rótulos, operadores, valores de enum, quais são ordenáveis e se a base suporta texto livre.

---

## O catálogo

| Campo | Papel |
|---|---|
| `as` | o nome público, o que vem no corpo da requisição |
| `column` | a expressão SQL. **Vem sempre do código**, nunca da requisição |
| `type` | `keyword` · `text` · `int` · `float` · `date` · `boolean` · `enum` |
| `operators` | `eq` · `in` · `gte` · `lte` · `gt` · `lt` · `between` · `like` |
| `enumValues` | valores aceitos quando `type` é `enum`; fora da lista, recusa |
| `orderable` | entra na lista de ordenações do `describe()` |
| `orderColumn` | expressão de ordenação, quando difere da de filtro |

`text[]` são as colunas que o texto livre varre. `match: 'number'` só participa quando o texto é todo dígito — `LIKE` sobre inteiro casaria `1` com `1234`, e aí o número da encomenda deixaria de identificar uma encomenda.

`tiebreak` é obrigatório e precisa ser **coluna única e não nula**: `OFFSET/FETCH` exige ordem total, e empate faz a mesma linha aparecer em duas páginas ou em nenhuma. Ele vai atrás de toda ordenação, inclusive a que o cliente pediu.

---

## Segurança

- **atributo e operador** são conferidos contra o catálogo antes de qualquer coisa; fora dele, `MssqlFilterError`;
- **valor nunca entra no SQL** — vai por parâmetro, convertido para o tipo declarado. O que não converte é recusado, e não vira consulta que não casa com nada: para quem usa a tela, são coisas diferentes;
- **`%`, `_` e `[`** são escapados no `LIKE`, com `ESCAPE '\'` em toda cláusula gerada. Sem isso, um `%` digitado na busca varre a tabela inteira;
- **`limit`** tem teto (`maxLimit`, padrão 200), e `offset` negativo é zero.

`MssqlFilterError` é erro de cliente: quem usa o componente traduz para **400**. Ele não estende `HttpException` de propósito — o componente não depende do NestJS, e amarrá-lo ao framework obrigaria quem consome a ter a mesma versão.

---

## Testes

```bash
npm install
npm test
npm run test:cov
```
