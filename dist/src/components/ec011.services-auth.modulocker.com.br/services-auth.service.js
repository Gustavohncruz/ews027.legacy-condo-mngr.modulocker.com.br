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
exports.ModulockerAuthService = void 0;
const jwt_1 = require("@nestjs/jwt");
const common_1 = require("@nestjs/common");
const moment = require("moment");
const mem_storage_service_1 = require("../../common/providers/memStorage/mem-storage.service");
let ModulockerAuthService = class ModulockerAuthService {
    constructor(redis, jwtService) {
        this.redis = redis;
        this.jwtService = jwtService;
        this.redisKey = 'login';
    }
    makeRedisKey(user) {
        return `login:${user}`;
    }
    async signToken(token_object) {
        return await this.jwtService.sign(token_object);
    }
    create_jwt_expire_at() {
        return moment().add(+process.env.JWT_EXPIRES * 3600, 'seconds').toDate();
    }
    extractCredential(authorization) {
        const data = authorization.split(' ');
        if (data?.length !== 2)
            return;
        const type_auth = data[0].toUpperCase();
        if (type_auth === "BASIC") {
            let credentials = Buffer.from(data[1], 'base64').toString('ascii').split(':');
            return {
                user: credentials[0],
                password: credentials[1]
            };
        }
    }
    async isUserLogged(userId) {
        return false;
    }
    getPages(user) {
        let userPages = [];
        return userPages;
    }
    getEndpoints(user) {
        let userEndpoints = [];
        return userEndpoints;
    }
};
exports.ModulockerAuthService = ModulockerAuthService;
exports.ModulockerAuthService = ModulockerAuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [mem_storage_service_1.MemStorageService,
        jwt_1.JwtService])
], ModulockerAuthService);
//# sourceMappingURL=services-auth.service.js.map