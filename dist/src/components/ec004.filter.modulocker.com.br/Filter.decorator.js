"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Filter = void 0;
const common_1 = require("@nestjs/common");
const iBaseEntity_1 = require("../ec010.types.modulocker.com.br/baseEntity/iBaseEntity");
const account_types_enum_1 = require("../ec010.types.modulocker.com.br/account/account-types.enum");
function extractLimitAndOffset(filters) {
    let limit = 0;
    let offset = 0;
    let order = undefined;
    let search = undefined;
    const tokens = filters.split('&');
    for (const token of tokens) {
        if (token.indexOf('limit=') >= 0) {
            limit = parseInt(token.split('=')[1]);
        }
        if (token.indexOf('offset=') >= 0) {
            offset = parseInt(token.split('=')[1]);
        }
        if (token.indexOf('order[asc]=') >= 0) {
            if (typeof order !== 'undefined')
                throw new common_1.HttpException('Não é possível atribuir mais de um tipo de ordenação à consulta', 400);
            order = {};
            order[token.split('=')[1]] = 'asc';
        }
        if (token.indexOf('order[desc]=') >= 0) {
            if (typeof order !== 'undefined')
                throw new common_1.HttpException('Não é possível atribuir mais de um tipo de ordenação à consulta', 400);
            order = {};
            order[token.split('=')[1]] = 'desc';
        }
        if (token.indexOf('search=') >= 0) {
            if (typeof search !== 'undefined')
                throw new common_1.HttpException('Não é possível executar mais de uma pesquisa por múltiplos atributos na mesma consulta', 400);
        }
    }
    return {
        limit: limit === 0 ? 1000 : limit,
        offset,
        order
    };
}
const accountNames = [
    'backoffice',
    'condoresident',
    'condomanager',
    'modulockerowner'
];
const getAccount = (url) => {
    for (const account of accountNames) {
        if (url.indexOf(`/${account}`) >= 0)
            return account_types_enum_1.AccountTypes[account];
    }
};
exports.Filter = (0, common_1.createParamDecorator)((data, req) => {
    const originalUrl = decodeURI(req.args[0].originalUrl);
    const urlOfIntersct = originalUrl.split('?')[1];
    const account = getAccount(originalUrl) ?? account_types_enum_1.AccountTypes.condoresident;
    if (!urlOfIntersct) {
        return {
            limit: 1000,
            offset: 0,
            where: { state: iBaseEntity_1.EntityLifeState.active }
        };
    }
    const filters = urlOfIntersct.split('&');
    const { limit, offset, order } = extractLimitAndOffset(urlOfIntersct);
    delete filters['limit'];
    delete filters['offset'];
    let filter = new data(filters, limit, offset, order);
    if (!filter)
        throw new common_1.HttpException("Erro na criação do filtro", 400);
    if (!filter.validate_filter(account))
        throw new common_1.HttpException("Filtros inválidos e/ou não permitidos", 400);
    const extracted = filter.makeFilter(filters);
    return extracted;
});
//# sourceMappingURL=Filter.decorator.js.map