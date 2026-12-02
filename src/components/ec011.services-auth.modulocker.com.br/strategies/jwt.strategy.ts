import { IAuthUser } from './../interfaces/IAuthUser.interface';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { HttpException, Injectable, Logger } from '@nestjs/common';
import { MemStorageService } from 'src/common/providers/memStorage/mem-storage.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {

    constructor(
        private readonly redis: MemStorageService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_KEY,
            passReqToCallback: true
        });
    }

    /**
     * @description 
     * @param user 
     * @returns 
     */
    private makeRedisKey(user: string) {
        return `login:${user}`
    }


    /**
     * @description monta a estrutura Trie otimizada para busca O(1)
     * @param user 
     */
    private getUserEndpoints(user: IAuthUser) {
        if (user?.compiledEndpoints === undefined) {
            Logger.debug('Compilando endpoints em estrutura Trie');
            let compiledEndpoints = {};

            for (const endpoint of user.endPoints) {
                const parts = endpoint.split('$');
                if (parts.length !== 2) continue;
                
                const method = parts[0];
                const tokens = parts[1].split('/');
                
                // Processa tokens removendo #filter
                const pathTokens = tokens.map(token => 
                    token.indexOf('#filter') >= 0 ? token.split('#filter')[0] : token
                );

                if (!compiledEndpoints[method]) {
                    compiledEndpoints[method] = {};
                }

                // Constroi Trie: method -> path1 -> path2 -> ... -> true
                let currentNode = compiledEndpoints[method];
                
                for (let i = 0; i < pathTokens.length; i++) {
                    const token = pathTokens[i];
                    
                    // Marca como parâmetro se tem #parameter
                    const isParameter = token.includes('#parameter');
                    const cleanToken = isParameter ? token.split('#parameter')[0] : token;
                    
                    // Cria nó se não existe
                    if (!currentNode[cleanToken]) {
                        currentNode[cleanToken] = {};
                    }
                    
                    // Marca se este nó aceita parâmetros
                    if (isParameter) {
                        currentNode[cleanToken]._isParameter = true;
                    }
                    
                    currentNode = currentNode[cleanToken];
                }
                
                // Marca fim de path válido
                currentNode._valid = true;
            }

            user.compiledEndpoints = compiledEndpoints;
            this.updateSession(user, compiledEndpoints);
            Logger.debug('Compilação Trie finalizada');
            return compiledEndpoints;
        }

        return user.compiledEndpoints;
    }

    /**
     * @description valida a permissão usando estrutura Trie O(k) onde k = segments do path
     */
    validateUserAccess(user: IAuthUser, method: string, userEndpoints: any, targetPath: string): boolean {
        const methodTrie = userEndpoints[method];
        if (!methodTrie) return false;
        
        const targetPathTokens = targetPath.split('/');
        let currentNode = methodTrie;
        
        // Navega pela Trie seguindo o path
        for (let i = 0; i < targetPathTokens.length; i++) {
            const token = targetPathTokens[i];
            
            // Tenta match exato primeiro
            if (currentNode[token]) {
                currentNode = currentNode[token];
                
                // Se chegou no fim do path e é válido
                if (i === targetPathTokens.length - 1 && currentNode._valid) {
                    return true;
                }
                
                // Se este nó aceita parâmetros, pode parar aqui também
                if (currentNode._isParameter && currentNode._valid) {
                    return true;
                }
                
                continue;
            }
            
            // Se não tem match exato, procura por nós que aceitam parâmetros
            let foundParameterMatch = false;
            for (const nodeKey in currentNode) {
                if (nodeKey.startsWith('_')) continue; // pula metadados
                
                const node = currentNode[nodeKey];
                if (node._isParameter) {
                    currentNode = node;
                    foundParameterMatch = true;
                    
                    // Se chegou no fim e é válido
                    if (i === targetPathTokens.length - 1 && node._valid) {
                        return true;
                    }
                    
                    break;
                }
            }
            
            if (!foundParameterMatch) {
                return false;
            }
        }
        
        // Verifica se terminou em nó válido
        return currentNode._valid === true;
    }

    /**
     * @description atualiza a sessão no Redis com os endpoints compilados
     * @param user 
     * @param compiledEndpoints 
     */
    private async updateSession(user: IAuthUser, compiledEndpoints: any): Promise<void> {
        try {
            const sessionKey = this.makeRedisKey(user.id);
            let sessionStoredValue = await this.redis.get(sessionKey);
            if (sessionStoredValue) {
                sessionStoredValue['compiledEndpoints'] = compiledEndpoints;
                await this.redis.store(sessionKey, sessionStoredValue);
            }
        } catch (error) {
            Logger.warn('Erro ao atualizar sessão com endpoints compilados:', error);
        }
    }

    /**
     * 
     * @param request 
     * @param user 
     */
    async canActivate(request: Request, user: IAuthUser): Promise<boolean> {
        if (!user) {
            throw new HttpException('Não autorizado, usuário inválido', 403);
        }

        if (!user.endPoints || user.endPoints.length === 0) {
            throw new HttpException('Não autorizado, usuário sem endpoints cadastrados', 403);
        }

        const { method, url } = request;
        const urlPath = url.split('/v1/')[1];
        const targetPath = urlPath?.split('?')[0] || '';

        const userEndpoints = this.getUserEndpoints(user);
        const canAccess = this.validateUserAccess(user, method, userEndpoints, targetPath);
        if (!canAccess) {
            throw new HttpException('Acesso negado ao recurso solicitado', 403);
        }

        return true;
    }


    /**
     * @description
     * @param object 
     * @returns 
     */
    private extractUserInterface(object: any): IAuthUser {
        if (!object || typeof object !== 'object') {
            throw new HttpException('Dados de sessão inválidos', 403);
        }
        
        const { 
            id, 
            currentAccountId, 
            currentAccountType, 
            accounts, 
            name, 
            currentPhone, 
            currentEmail, 
            isHandi, 
            receiveOnRegularBoxes, 
            tokens, 
            compiledEndpoints, 
            condoIds 
        } = object;

        if (!id || !currentAccountId || currentAccountType === undefined || !Array.isArray(accounts)) {
            throw new HttpException('Dados de sessão incompletos', 403);
        }
        
        const accountTypeNum = Number(currentAccountType);
        if (isNaN(accountTypeNum) || accountTypeNum < 0) {
            throw new HttpException('Tipo de conta inválido', 403);
        }
        
        let accountData = null;
        for (let i = 0; i < accounts.length; i++) {
            if (accounts[i].id === currentAccountId) {
                accountData = accounts[i];
                break;
            }
        }
        
        if (!accountData) {
            throw new HttpException('Conta não encontrada', 403);
        }
        
        if (!Array.isArray(accountData.endpoints)) {
            throw new HttpException('Endpoints da conta inválidos', 403);
        }
        
        const user: IAuthUser = {
            id,
            name: name || '',
            phone: currentPhone || '',
            email: currentEmail || '',
            isHandi: Boolean(isHandi),
            receiveOnRegularBoxes: Boolean(receiveOnRegularBoxes),
            accountType: accountTypeNum,
            accountId: currentAccountId,
            pages: Array.isArray(accountData.pages) ? accountData.pages : [],
            endPoints: accountData.endpoints,
            accountArgs: undefined,
            token: tokens?.auth || '',
            refreshToken: tokens?.refresh || '',
            compiledEndpoints: compiledEndpoints?? undefined,
            // guarda de tipo: valor malformado vindo do Redis não pode virar algo que o
            // consumidor confunda com uma lista válida de condomínios
            condoIds: Array.isArray(condoIds) ? condoIds : undefined,
        };
        
        return user;
    } 

    /**
     * @description 
     * @param payload 
     * @returns 
     */
    async validate(request: Request, payload: any): Promise<IAuthUser> {    
        const sessionStoredValue = await this.redis.get(this.makeRedisKey(payload?.user));
        if (!sessionStoredValue)
            throw new HttpException('Não autorizado', 403);

        const user = this.extractUserInterface(sessionStoredValue);

        const res = await this.canActivate(request,user);
        if(!res)
           throw new HttpException('Sem permissão para acessar o recurso',403);

        return user;
    }
}