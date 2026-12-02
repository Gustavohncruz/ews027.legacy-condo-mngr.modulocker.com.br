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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AuditLogProducer_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLogProducer = void 0;
const nestjs_rabbitmq_1 = require("@golevelup/nestjs-rabbitmq");
const common_1 = require("@nestjs/common");
const audit_log_constants_1 = require("../audit-log.constants");
let AuditLogProducer = AuditLogProducer_1 = class AuditLogProducer {
    constructor(config, amqp) {
        this.config = config;
        this.amqp = amqp;
        this.logger = new common_1.Logger(AuditLogProducer_1.name);
    }
    async publish(payload) {
        if (!this.amqp) {
            this.logger.warn('AmqpConnection não disponível — audit log descartado');
            return;
        }
        const exchange = this.config.rabbit?.exchange ?? audit_log_constants_1.DEFAULT_AUDIT_LOG_EXCHANGE;
        const routingKey = this.buildRoutingKey(payload);
        try {
            await this.amqp.publish(exchange, routingKey, payload, {
                persistent: true,
                contentType: 'application/json',
            });
        }
        catch (err) {
            this.logger.error(`Falha ao publicar audit log [${routingKey}]: ${err?.message ?? err}`);
        }
    }
    buildRoutingKey(payload) {
        const service = this.sanitize(payload.serviceName);
        const entity = this.sanitize(payload.entity);
        const op = payload.operation.toLowerCase();
        return `audit.${service}.${entity}.${op}`;
    }
    sanitize(value) {
        return (value ?? 'unknown')
            .toString()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'unknown';
    }
};
exports.AuditLogProducer = AuditLogProducer;
exports.AuditLogProducer = AuditLogProducer = AuditLogProducer_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(audit_log_constants_1.AUDIT_LOG_MODULE_CONFIG)),
    __param(1, (0, common_1.Optional)()),
    __metadata("design:paramtypes", [Object, nestjs_rabbitmq_1.AmqpConnection])
], AuditLogProducer);
//# sourceMappingURL=audit-log.producer.js.map