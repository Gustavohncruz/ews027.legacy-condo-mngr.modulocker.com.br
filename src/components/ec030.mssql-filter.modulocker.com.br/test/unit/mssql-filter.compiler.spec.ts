import { MssqlFilterCompiler } from '../../src/mssql-filter.compiler';
import { MssqlFilterError } from '../../src/mssql-filter.error';
import { MssqlFilterSpec } from '../../src/mssql-filter.types';

const spec: MssqlFilterSpec = {
    attributes: [
        { as: 'condoId', column: 'I.UUIDINSTALL', type: 'keyword', operators: ['eq', 'in'], label: 'Condomínio' },
        {
            as: 'state', column: 'T.STTRANSACAO', type: 'enum', operators: ['eq', 'in'],
            enumValues: [0, 5, 13], humanize: { 0: 'Aguardando retirada' }, orderable: true,
        },
        { as: 'tag', column: 'B.TAG', type: 'number', operators: ['eq'] },
        { as: 'createdAt', column: 'T.DHTRANSACAO', type: 'date', operators: ['gte', 'lte', 'between'], orderable: true },
        { as: 'pending', column: 'T.FINISHED', type: 'boolean', operators: ['eq'] },
        { as: 'recipient', column: 'U.NMUSUARIO', type: 'text', operators: ['like'] },
    ],
    text: [
        { column: 'U.NMUSUARIO', match: 'prefix' },
        { column: 'T.IDTRANSACAO', match: 'number' },
    ],
    defaultOrder: { column: 'T.DHTRANSACAO', direction: 'desc' },
    tiebreak: { column: 'T.IDTRANSACAO', direction: 'desc' },
};

const compiler = new MssqlFilterCompiler(spec);

describe('MssqlFilterCompiler — catálogo', () => {

    it('descreve os atributos, os ordenáveis e recusa fuzzy', () => {

        const described = compiler.describe();

        expect(described.supportsFuzzy).toBe(false);
        expect(described.supportsText).toBe(true);
        expect(described.filters).toHaveLength(6);
        expect(described.orders.map((order) => order.attribute)).toEqual(['state', 'createdAt']);
        expect(described.filters[0].label).toBe('Condomínio');
        // O rótulo do valor viaja junto: a tela não mostra o número cru do banco.
        expect(described.filters[1].humanize).toEqual({ 0: 'Aguardando retirada' });
        // Sem `label`, o nome público serve de rótulo — a tela nunca fica sem texto.
        expect(described.filters[2].label).toBe('tag');
    });

    it('recusa catálogo com atributo repetido', () => {

        expect(() => new MssqlFilterCompiler({
            ...spec,
            attributes: [spec.attributes[0], spec.attributes[0]],
        })).toThrow(MssqlFilterError);
    });
});

describe('MssqlFilterCompiler — cláusulas', () => {

    it('sem filtro nenhum, o where é verdadeiro e não inventa parâmetro', () => {

        const compiled = compiler.compile({});

        expect(compiled.where).toBe('1 = 1');
        expect(compiled.params).toEqual([]);
        expect(compiled.orderBy).toBe('T.DHTRANSACAO DESC, T.IDTRANSACAO DESC');
    });

    it('continua a numeração a partir dos parâmetros que a consulta já tem', () => {

        const compiled = compiler.compile(
            { filters: [{ attribute: 'tag', operator: 'eq', value: '12' }] },
            [7, 'abc'],
        );

        expect(compiled.where).toBe('B.TAG = @2');
        expect(compiled.params).toEqual([7, 'abc', 12]);
    });

    it('junta filtros com AND e nega os de `not`', () => {

        const compiled = compiler.compile({
            filters: [{ attribute: 'condoId', operator: 'eq', value: 'uuid-1' }],
            not: [{ attribute: 'state', operator: 'in', value: [5, 13] }],
        });

        expect(compiled.where).toBe('I.UUIDINSTALL = @0 AND NOT (T.STTRANSACAO IN (@1, @2))');
        expect(compiled.params).toEqual(['uuid-1', 5, 13]);
    });

    it('between vira BETWEEN com os dois extremos convertidos', () => {

        const compiled = compiler.compile({
            filters: [{
                attribute: 'createdAt',
                operator: 'between',
                value: ['2026-01-01T00:00:00.000Z', '2026-02-01T00:00:00.000Z'],
            }],
        });

        expect(compiled.where).toBe('T.DHTRANSACAO BETWEEN @0 AND @1');
        expect(compiled.params[0]).toBeInstanceOf(Date);
        expect((compiled.params[0] as Date).toISOString()).toBe('2026-01-01T00:00:00.000Z');
    });

    it('like é prefixo e escapa os curingas do LIKE', () => {

        const compiled = compiler.compile({
            filters: [{ attribute: 'recipient', operator: 'like', value: '100%_[x' }],
        });

        expect(compiled.where).toBe("U.NMUSUARIO LIKE @0 ESCAPE '\\'");
        expect(compiled.params).toEqual(['100\\%\\_\\[x%']);
    });

    it('booleano aceita a forma de texto que chega pela query string', () => {

        expect(compiler.compile({
            filters: [{ attribute: 'pending', operator: 'eq', value: 'false' }],
        }).params).toEqual([false]);

        expect(compiler.compile({
            filters: [{ attribute: 'pending', operator: 'eq', value: true }],
        }).params).toEqual([true]);
    });
});

describe('MssqlFilterCompiler — recusas', () => {

    const recusa = (request: Parameters<typeof compiler.compile>[0], trecho: string) => {
        expect(() => compiler.compile(request)).toThrow(MssqlFilterError);
        expect(() => compiler.compile(request)).toThrow(trecho);
    };

    it('atributo fora do catálogo', () => {
        recusa(
            { filters: [{ attribute: 'senha', operator: 'eq', value: 'x' }] },
            'Atributo não filtrável: senha',
        );
    });

    it('operador que o atributo não declara', () => {
        recusa(
            { filters: [{ attribute: 'condoId', operator: 'like', value: 'x' }] },
            'Operador like não vale para condoId',
        );
    });

    it('valor fora do enum', () => {
        recusa(
            { filters: [{ attribute: 'state', operator: 'eq', value: 99 }] },
            'state não aceita "99"',
        );
    });

    it('booleano que não é booleano', () => {
        recusa(
            { filters: [{ attribute: 'pending', operator: 'eq', value: 'talvez' }] },
            'pending espera booleano',
        );
    });

    it('número que não é número', () => {
        recusa(
            { filters: [{ attribute: 'tag', operator: 'eq', value: 'quinze' }] },
            'tag espera número',
        );
    });

    it('data que não é data', () => {
        recusa(
            { filters: [{ attribute: 'createdAt', operator: 'gte', value: 'ontem' }] },
            'createdAt espera data',
        );
    });

    it('lista vazia no in — a página inteira não é o que o cliente pediu', () => {
        recusa(
            { filters: [{ attribute: 'state', operator: 'in', value: [] }] },
            'state com in espera uma lista',
        );
    });

    it('between com um extremo só', () => {
        recusa(
            { filters: [{ attribute: 'createdAt', operator: 'between', value: ['2026-01-01'] }] },
            'espera 2 valores, recebeu 1',
        );
    });

    it('valor nulo', () => {
        recusa(
            { filters: [{ attribute: 'tag', operator: 'eq', value: null }] },
            'tag não aceita valor vazio',
        );
    });

    it('fuzzy, que esta base não tem', () => {
        expect(() => compiler.compile({ fuzzy: true } as never))
            .toThrow('Busca aproximada não existe nesta base');
    });

    it('ordenar por atributo que não é ordenável', () => {
        expect(() => compiler.compile({ order: { attribute: 'tag' } }))
            .toThrow('Não é possível ordenar por tag');
    });

    it('texto livre quando o catálogo não declara coluna nenhuma', () => {

        const semTexto = new MssqlFilterCompiler({ ...spec, text: [] });

        expect(() => semTexto.compile({ query: 'fulano' }))
            .toThrow('Busca por texto não está disponível');
        expect(semTexto.describe().supportsText).toBe(false);
    });
});

describe('MssqlFilterCompiler — texto livre', () => {

    it('varre as colunas de texto e ignora as numéricas quando o texto não é número', () => {

        const compiled = compiler.compile({ query: 'fulano' });

        expect(compiled.where).toBe("(U.NMUSUARIO LIKE @0 ESCAPE '\\')");
        expect(compiled.params).toEqual(['fulano%']);
    });

    it('texto todo dígito também casa a coluna numérica, por igualdade', () => {

        const compiled = compiler.compile({ query: '218881' });

        expect(compiled.where).toBe("(U.NMUSUARIO LIKE @0 ESCAPE '\\' OR T.IDTRANSACAO = @1)");
        expect(compiled.params).toEqual(['218881%', 218881]);
    });

    it('texto em branco não filtra nada', () => {
        expect(compiler.compile({ query: '   ' }).where).toBe('1 = 1');
    });

    it('texto que não casa com coluna alguma devolve página vazia, e não erro', () => {

        const soNumero = new MssqlFilterCompiler({
            ...spec,
            text: [{ column: 'T.IDTRANSACAO', match: 'number' }],
        });

        expect(soNumero.compile({ query: 'fulano' }).where).toBe('1 = 0');
    });

    it('coluna `exact` casa por igualdade, sem curinga', () => {

        const exata = new MssqlFilterCompiler({
            ...spec,
            text: [{ column: 'T.UUIDTRANSACAO', match: 'exact' }, { column: 'T.OBS', match: 'contains' }],
        });

        const compiled = exata.compile({ query: 'abc' });

        expect(compiled.where).toBe("(T.UUIDTRANSACAO = @0 OR T.OBS LIKE @1 ESCAPE '\\')");
        expect(compiled.params).toEqual(['abc', '%abc%']);
    });

    it('combina com os demais filtros por AND', () => {

        const compiled = compiler.compile({
            query: 'ana',
            filters: [{ attribute: 'condoId', operator: 'in', value: ['a', 'b'] }],
        });

        expect(compiled.where).toBe(
            "(U.NMUSUARIO LIKE @0 ESCAPE '\\') AND I.UUIDINSTALL IN (@1, @2)",
        );
    });
});

describe('MssqlFilterCompiler — ordem e página', () => {

    it('a ordem pedida vem antes do desempate', () => {

        expect(compiler.compile({ order: { attribute: 'state', direction: 'asc' } }).orderBy)
            .toBe('T.STTRANSACAO ASC, T.IDTRANSACAO DESC');
    });

    it('usa orderColumn quando o atributo declara uma', () => {

        const comOrderColumn = new MssqlFilterCompiler({
            ...spec,
            attributes: [
                ...spec.attributes,
                {
                    as: 'condoName', column: 'I.DSINSTALL', orderColumn: 'I.IDINSTALL',
                    type: 'text', operators: ['like'], orderable: true,
                },
            ],
        });

        expect(comOrderColumn.compile({ order: { attribute: 'condoName' } }).orderBy)
            .toBe('I.IDINSTALL DESC, T.IDTRANSACAO DESC');
    });

    it('não repete o desempate quando a ordem padrão já é ele', () => {

        const mesmaColuna = new MssqlFilterCompiler({
            ...spec,
            defaultOrder: { column: 'T.IDTRANSACAO', direction: 'desc' },
        });

        expect(mesmaColuna.compile({}).orderBy).toBe('T.IDTRANSACAO DESC');
    });

    it('limite cai no padrão, respeita o pedido e para no teto', () => {

        expect(compiler.compile({}).limit).toBe(20);
        expect(compiler.compile({ limit: 50 }).limit).toBe(50);
        expect(compiler.compile({ limit: 5000 }).limit).toBe(200);
        expect(compiler.compile({ limit: 0 }).limit).toBe(20);
        expect(compiler.compile({ limit: -3 }).limit).toBe(20);
    });

    it('offset negativo ou ausente é zero', () => {

        expect(compiler.compile({}).offset).toBe(0);
        expect(compiler.compile({ offset: -10 }).offset).toBe(0);
        expect(compiler.compile({ offset: 40 }).offset).toBe(40);
    });
});
