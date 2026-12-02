"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtStrategy = void 0;
const passport_jwt_1 = require("passport-jwt");
const passport_1 = require("@nestjs/passport");
const common_1 = require("@nestjs/common");
const mem_storage_service_1 = require("../../../common/providers/memStorage/mem-storage.service");
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    constructor(redis) {
        super({
            jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_KEY,
            passReqToCallback: true
        });
        this.redis = redis;
    }
    makeRedisKey(user) {
        return `login:${user}`;
    }
    getUserEndpoints(user) {
        if (user?.compiledEndpoints === undefined) {
            common_1.Logger.debug('Compilando endpoints em estrutura Trie');
            let compiledEndpoints = {};
            for (const endpoint of user.endPoints) {
                const parts = endpoint.split('$');
                if (parts.length !== 2)
                    continue;
                const method = parts[0];
                const tokens = parts[1].split('/');
                const pathTokens = tokens.map(token => token.indexOf('#filter') >= 0 ? token.split('#filter')[0] : token);
                if (!compiledEndpoints[method]) {
                    compiledEndpoints[method] = {};
                }
                let currentNode = compiledEndpoints[method];
                for (let i = 0; i < pathTokens.length; i++) {
                    const token = pathTokens[i];
                    const isParameter = token.includes('#parameter');
                    const cleanToken = isParameter ? token.split('#parameter')[0] : token;
                    if (!currentNode[cleanToken]) {
                        currentNode[cleanToken] = {};
                    }
                    if (isParameter) {
                        currentNode[cleanToken]._isParameter = true;
                    }
                    currentNode = currentNode[cleanToken];
                }
                currentNode._valid = true;
            }
            user.compiledEndpoints = compiledEndpoints;
            this.updateSession(user, compiledEndpoints);
            common_1.Logger.debug('Compilação Trie finalizada');
            return compiledEndpoints;
        }
        return user.compiledEndpoints;
    }
    validateUserAccess(user, method, userEndpoints, targetPath) {
        const methodTrie = userEndpoints[method];
        if (!methodTrie)
            return false;
        const targetPathTokens = targetPath.split('/');
        let currentNode = methodTrie;
        for (let i = 0; i < targetPathTokens.length; i++) {
            const token = targetPathTokens[i];
            if (currentNode[token]) {
                currentNode = currentNode[token];
                if (i === targetPathTokens.length - 1 && currentNode._valid) {
                    return true;
                }
                if (currentNode._isParameter && currentNode._valid) {
                    return true;
                }
                continue;
            }
            let foundParameterMatch = false;
            for (const nodeKey in currentNode) {
                if (nodeKey.startsWith('_'))
                    continue;
                const node = currentNode[nodeKey];
                if (node._isParameter) {
                    currentNode = node;
                    foundParameterMatch = true;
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
        return currentNode._valid === true;
    }
    async updateSession(user, compiledEndpoints) {
        try {
            const sessionKey = this.makeRedisKey(user.id);
            let sessionStoredValue = await this.redis.get(sessionKey);
            if (sessionStoredValue) {
                sessionStoredValue['compiledEndpoints'] = compiledEndpoints;
                await this.redis.store(sessionKey, sessionStoredValue);
            }
        }
        catch (error) {
            common_1.Logger.warn('Erro ao atualizar sessão com endpoints compilados:', error);
        }
    }
    async canActivate(request, user) {
        if (!user) {
            throw new common_1.HttpException('Não autorizado, usuário inválido', 403);
        }
        if (!user.endPoints || user.endPoints.length === 0) {
            throw new common_1.HttpException('Não autorizado, usuário sem endpoints cadastrados', 403);
        }
        const { method, url } = request;
        const urlPath = url.split('/v1/')[1];
        const targetPath = urlPath?.split('?')[0] || '';
        const userEndpoints = this.getUserEndpoints(user);
        const canAccess = this.validateUserAccess(user, method, userEndpoints, targetPath);
        if (!canAccess) {
            throw new common_1.HttpException('Acesso negado ao recurso solicitado', 403);
        }
        return true;
    }
    extractUserInterface(object) {
        if (!object || typeof object !== 'object') {
            throw new common_1.HttpException('Dados de sessão inválidos', 403);
        }
        const { id, currentAccountId, currentAccountType, accounts, name, currentPhone, currentEmail, isHandi, receiveOnRegularBoxes, tokens, compiledEndpoints, condoIds } = object;
        if (!id || !currentAccountId || currentAccountType === undefined || !Array.isArray(accounts)) {
            throw new common_1.HttpException('Dados de sessão incompletos', 403);
        }
        const accountTypeNum = Number(currentAccountType);
        if (isNaN(accountTypeNum) || accountTypeNum < 0) {
            throw new common_1.HttpException('Tipo de conta inválido', 403);
        }
        let accountData = null;
        for (let i = 0; i < accounts.length; i++) {
            if (accounts[i].id === currentAccountId) {
                accountData = accounts[i];
                break;
            }
        }
        if (!accountData) {
            throw new common_1.HttpException('Conta não encontrada', 403);
        }
        if (!Array.isArray(accountData.endpoints)) {
            throw new common_1.HttpException('Endpoints da conta inválidos', 403);
        }
        const user = {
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
            compiledEndpoints: compiledEndpoints ?? undefined,
            condoIds: Array.isArray(condoIds) ? condoIds : undefined,
        };
        return user;
    }
    async validate(request, payload) {
        const sessionStoredValue = await this.redis.get(this.makeRedisKey(payload?.user));
        if (!sessionStoredValue)
            throw new common_1.HttpException('Não autorizado', 403);
        const user = this.extractUserInterface(sessionStoredValue);
        const res = await this.canActivate(request, user);
        if (!res)
            throw new common_1.HttpException('Sem permissão para acessar o recurso', 403);
        return user;
    }
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [mem_storage_service_1.MemStorageService])
], JwtStrategy);
//# sourceMappingURL=jwt.strategy.js.map