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
exports.MessabusService = void 0;
const common_1 = require("@nestjs/common");
const nestjs_rabbitmq_1 = require("@golevelup/nestjs-rabbitmq");
let MessabusService = class MessabusService {
    constructor(deviceConnection) {
        this.deviceConnection = deviceConnection;
    }
    async publish(exchange, routing_key, message) {
        this.deviceConnection.publish(exchange, routing_key, message);
    }
    async remoteProcedureCall(exchange, routing_key, body, timeout = 600000) {
        try {
            return await this.deviceConnection.request({
                exchange: exchange,
                routingKey: routing_key,
                payload: body,
                timeout,
            });
        }
        catch (err) {
            common_1.Logger.debug('rpc call exception:' + err);
            throw err;
        }
    }
};
exports.MessabusService = MessabusService;
exports.MessabusService = MessabusService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_rabbitmq_1.AmqpConnection])
], MessabusService);
//# sourceMappingURL=message-bus.service.js.map