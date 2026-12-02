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
exports.McmHttpClientHelper = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
let McmHttpClientHelper = class McmHttpClientHelper {
    constructor(httpService) {
        this.httpService = httpService;
    }
    buildRequestParams(config) {
        let porta = 8080;
        let url = `http://${config.ip}:${porta}/${config.routeType}/v1/${config.idMcm}`;
        let headerKey = 'token';
        let headerValue = config.routeType === 'command'
            ? (process.env.BROKER_HEADER || '0123456789ABCDEF')
            : '0123456789ABCDEF';
        if (config.isBroker === 1) {
            const brokerIp = process.env.BROKER_IP_MODULOCKER || config.ip;
            porta = parseInt(process.env.BROKER_PORT_MODULOCKER || '443', 10);
            const cleanIp = brokerIp.endsWith('/') ? brokerIp.slice(0, -1) : brokerIp;
            const baseUrl = cleanIp.startsWith('http') ? cleanIp : `http://${cleanIp}`;
            const brokerPath = process.env.BROKER_URL_MODULOCKER || '/';
            url = `${baseUrl}:${porta}${brokerPath}${config.routeType}`;
            headerKey = 'serial';
            headerValue = config.snMcm;
        }
        return { url, headers: { 'Content-Type': 'application/json', [headerKey]: headerValue } };
    }
    async post(config, payload, timeout = 30000) {
        const { url, headers } = this.buildRequestParams(config);
        return (0, rxjs_1.firstValueFrom)(this.httpService.post(url, payload, { headers, timeout }).pipe((0, rxjs_1.catchError)((error) => {
            throw error;
        })));
    }
};
exports.McmHttpClientHelper = McmHttpClientHelper;
exports.McmHttpClientHelper = McmHttpClientHelper = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService])
], McmHttpClientHelper);
//# sourceMappingURL=mcm-http-client.helper.js.map