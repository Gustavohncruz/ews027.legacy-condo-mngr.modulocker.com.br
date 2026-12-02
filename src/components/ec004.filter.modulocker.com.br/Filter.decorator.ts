import { createParamDecorator, HttpException } from '@nestjs/common';
import { EntityLifeState } from '../ec010.types.modulocker.com.br/baseEntity/iBaseEntity';
import { AccountTypes, AccountTypesNames } from '../ec010.types.modulocker.com.br/account/account-types.enum';


function extractLimitAndOffset(filters:string) {
    let limit = 0;
    let offset = 0;
    let order = undefined
    let search = undefined
    const tokens = filters.split('&');

    for(const token of tokens) {
        if(token.indexOf('limit=')>=0) {
            limit = parseInt(token.split('=')[1]);
        }

        if(token.indexOf('offset=')>=0){
            offset = parseInt(token.split('=')[1]);
        }

        if (token.indexOf('order[asc]=') >= 0) {
            if(typeof order !== 'undefined') throw new HttpException('Não é possível atribuir mais de um tipo de ordenação à consulta',400);
            order = {};
            order[token.split('=')[1]] = 'asc'
        }

        if (token.indexOf('order[desc]=') >= 0) {
            if(typeof order !== 'undefined') throw new HttpException('Não é possível atribuir mais de um tipo de ordenação à consulta',400);
            order = {};
            order[token.split('=')[1]] = 'desc'
        }

        if(token.indexOf('search=') >= 0) {
            if(typeof search !== 'undefined') 
                throw new HttpException('Não é possível executar mais de uma pesquisa por múltiplos atributos na mesma consulta',400);            
        }
    }

    return {
        limit:limit===0?1000:limit,
        offset,
        order
    };
}

const accountNames: string[] = [
    'backoffice',
    'condoresident',
    'condomanager',
    'modulockerowner'
];

const getAccount = (url): AccountTypesNames => {
    for (const account of accountNames) {
        if (url.indexOf(`/${account}`) >= 0)
            return AccountTypes[account as any as string]
    }
}

export const Filter = createParamDecorator((data:any, req) => {
    const originalUrl = decodeURI(req.args[0].originalUrl);
    const urlOfIntersct = originalUrl.split('?')[1];
    const account = getAccount(originalUrl) ?? AccountTypes.condoresident;

    if(!urlOfIntersct) {
        return {
            limit:1000,
            offset:0,
            where: { state: EntityLifeState.active}
        }
    }
        
    const filters = urlOfIntersct.split('&');
    const {limit, offset, order} = extractLimitAndOffset(urlOfIntersct);

    delete filters['limit'];
    delete filters['offset'];

    let filter = new data(filters,limit,offset,order);
    
    if(!filter)  throw new HttpException("Erro na criação do filtro",400)
    if(!filter.validate_filter(account)) throw new HttpException("Filtros inválidos e/ou não permitidos", 400)
    const extracted = filter.makeFilter(filters);

    
    return extracted;
});


