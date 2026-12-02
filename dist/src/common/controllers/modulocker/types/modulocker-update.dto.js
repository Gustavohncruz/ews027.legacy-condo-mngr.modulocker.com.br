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
exports.ModulockerPatchDTO = exports.ModulockerUpdateDTO = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const parametroOperacional_update_dto_1 = require("../../parametroOperacional/types/parametroOperacional-update.dto");
const mcmParameter_update_dto_1 = require("../../mcmParameter/types/mcmParameter-update.dto");
const nodeTemplate_update_dto_1 = require("../../nodeTemplate/type/nodeTemplate-update.dto");
const swagger_1 = require("@nestjs/swagger");
class ModulockerUpdateDTO {
}
exports.ModulockerUpdateDTO = ModulockerUpdateDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "UUID do Modulocker",
        example: "550E8400-E29B-41D4-A716-446655440000",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ModulockerUpdateDTO.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Descrição do Modulocker",
        example: "MODULOCKER TORRE A",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModulockerUpdateDTO.prototype, "description", void 0);
class ModulockerPatchDTO {
}
exports.ModulockerPatchDTO = ModulockerPatchDTO;
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "idMcm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Serial number",
        example: "SN123456789",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModulockerPatchDTO.prototype, "snMcm", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], ModulockerPatchDTO.prototype, "dhInstalacao", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], ModulockerPatchDTO.prototype, "dhAtivacao", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], ModulockerPatchDTO.prototype, "dhDesinstalacao", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Descrição do Modulocker",
        example: "MODULOCKER BLOCO B",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModulockerPatchDTO.prototype, "dsMcm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Validade em minutos",
        example: 1440,
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "cahtaValidityMin", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "UUID do Modulocker",
        example: "550E8400-E29B-41D4-A716-446655440000",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ModulockerPatchDTO.prototype, "uuidMcm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Aprovação automática",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "aprovacaoAutomatica", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Bloqueio cadeirante",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "flBlockCadeirante", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "protoBuffer", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "idEndereco", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModulockerPatchDTO.prototype, "connId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIP)(),
    __metadata("design:type", String)
], ModulockerPatchDTO.prototype, "ip", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Status do Modulocker",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "stMcm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "UUID da instalação",
        example: "550E8400-29B-41D4-A716-446655440111",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModulockerPatchDTO.prototype, "uuidInstall", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "idInstall", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "isBrokerModulocker", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerPatchDTO.prototype, "managementnodejs", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: [
            { chave: "ENTREGADOR", valor: "3" },
            { chave: "R-400-CORREIOS-LOGGED-IN", valor: "1" },
            { chave: "R-401-CORREIOS-LOGGED-OFF", valor: "1" },
            { chave: "R-402-CORREIOS-CLOCK-ADJUSTED", valor: "1" },
            { chave: "R-403-CORREIOS-BLOCKED-BOX", valor: "1" },
            { chave: "R-404-CORREIOS-UNBLOCKED-BOX", valor: "1" },
            { chave: "LOGCORREIOSEXPIRA", valor: "120" },
            { chave: "ENABLENEWCONTROLLER", valor: "1" },
            { chave: "REGULARDELIVERYMODE", valor: "0" },
            { chave: "PICKUPLEFTOPENEDDOORNOTIFTIME", valor: "120000" },
            { chave: "DROPOFFLEFTOPENEDDOORNOTIFTIME", valor: "120000" },
            { chave: "ENABLEPICKUPBYPWD", valor: "1" },
            { chave: "MAXOFFLINEDROPOFF", valor: "1" },
            { chave: "CONTACTPHONE", valor: "+55 (11) 2268 4800" },
            { chave: "DROPOFFMAXDOORCLOSINGTIME", valor: "60000" },
            { chave: "ENABLEBOXESSCENARIOCHANGESUPDATEBACKEND", valor: "1" },
            { chave: "ENABLEBOXOPENINGACTION", valor: "1" },
            { chave: "ENABLEOFFLINEDROPOFF", valor: "0" },
            { chave: "ENABLEREPORTBOXAVAILABLE", valor: "1" },
            { chave: "ENABLEREPORTBOXEXPIRED", valor: "1" },
            { chave: "ENABLEREPORTBOXFAILED", valor: "1" },
            { chave: "ENABLEREPORTBOXINACTIVE", valor: "1" },
            { chave: "ENABLEREPORTBOXOPENEDAFTERDROPOFF", valor: "1" },
            { chave: "ENABLEREPORTBOXOPENEDAFTERPICKUP", valor: "1" },
            { chave: "ENABLEREPORTBOXPICKED", valor: "1" },
            { chave: "ENABLEREPORTBOXTAMPERED", valor: "1" },
            { chave: "ENABLEREPORTBOXUNENROLLED", valor: "1" },
            { chave: "ENABLEREPORTBOXWAITINGPICKUP", valor: "1" },
            { chave: "ENABLETONSIRENBOXALARM", valor: "1" },
            { chave: "ENABLETONSIRENBOXTAMPER", valor: "1" },
            { chave: "ENABLETONSIRENCAMALARM", valor: "1" },
            { chave: "ENABLETONSIRENCAMREMOVED", valor: "1" },
            { chave: "ENABLETONSIRENCOLUMNOPEN", valor: "1" },
            { chave: "INTERVALFORBOXOPENRETRIAL", valor: "1000" },
            { chave: "MAXBOXFAILSTOUNAVAIL", valor: "3" },
            { chave: "MAXDOOROPENINGDELAY", valor: "5000" },
            { chave: "MINLOGTAGTOREPORT", valor: "500" },
            { chave: "OPENBOXBLINKINTERVAL", valor: "2000" },
            { chave: "OPENBOXFLASHINTERVAL", valor: "300" },
            { chave: "OPENBOXLEDINTERVAL", valor: "5000" },
            { chave: "PASSWORDLENGTH", valor: "6" },
            { chave: "PASSWORDTYPEALPHA", valor: "0" },
            { chave: "PICKUPMAXDOORCLOSINGTIME", valor: "60000" },
            { chave: "R-000-BOXABERTOAPOSENTREGA", valor: "1" },
            { chave: "R-001-BOXABERTOAPOSRETIRADA", valor: "1" },
            { chave: "R-002-BOXNAOREGISTRADO", valor: "0" },
            { chave: "R-003-BOXDISPONIVEL", valor: "1" },
            { chave: "R-004-AGUARANDORETIRADA", valor: "1" },
            { chave: "R-005-TRANSACAOEMANDAMENTO", valor: "1" },
            { chave: "R-006-TRANSACAOFINALIZADA", valor: "1" },
            { chave: "R-007-BOXEXPIRADO", valor: "1" },
            { chave: "R-008-BOXCOMFALHA", valor: "0" },
            { chave: "R-009-BOXINATIVO", valor: "0" },
            { chave: "R-010-BOX-VIOLADO", valor: "1" },
            { chave: "R-100-TAMPER-VIOLADO", valor: "1" },
            { chave: "R-101-TAMPER-RESTAURADO", valor: "1" },
            { chave: "R-200-BRIDGE-OFFLINE", valor: "0" },
            { chave: "R-201-BRIDGE-ONLINE", valor: "0" },
            { chave: "R-202-DRIVER-OFFLINE", valor: "0" },
            { chave: "R-203-DRIVER-ONLINE", valor: "0" },
            { chave: "R-204-NOVO-TICKET-RECEBIDO", valor: "1" },
            { chave: "R-205-NOVO-TICKET-EXPIRADO", valor: "1" },
            { chave: "R-206-SIRENE-DESLIGADA-TICKET", valor: "1" },
            { chave: "R-207-SEM-AC", valor: "1" },
            { chave: "R-208-COM-AC", valor: "1" },
            { chave: "R-209-BAT-DESCONECTADA", valor: "1" },
            { chave: "R-210-BAT-DESCARREGADA", valor: "1" },
            { chave: "R-211-BAT-CARGA-COMPLETA", valor: "1" },
            { chave: "R-212-TROCA-APN", valor: "1" },
            { chave: "R-213-DISPARO-SIRENE", valor: "1" },
            { chave: "R-214-SIRENE-DESLIGADA", valor: "1" },
            { chave: "R-215-SIRENE-DESCONECTADA", valor: "1" },
            { chave: "R-216-SIRENE-RECONECTADA", valor: "1" },
            { chave: "R-217-BOX-ABERTO", valor: "0" },
            { chave: "R-218-BOX-FECHADO", valor: "0" },
            { chave: "R-219-ENTREGA", valor: "1" },
            { chave: "R-220-RETIRADA", valor: "1" },
            { chave: "R-221-PORTA-ABERTA-ENTREGA", valor: "0" },
            { chave: "R-222-PORTA-ABERTA-RETIRADA", valor: "0" },
            { chave: "R-223-FALHA-ABERTURA-ENTREGA", valor: "1" },
            { chave: "R-224-FALHA-ABERTURA-RETIRADA", valor: "1" },
            { chave: "R-225-FALHA-ABERTUR-TESTE", valor: "1" },
            { chave: "R-226-NOVO-TICKET-ERRO", valor: "1" },
            { chave: "R-227-NOVO-TICKET-CONFIG", valor: "1" },
            { chave: "R-300-ACESSO-CONFIG", valor: "1" },
            { chave: "R-301-ABERTURA-EMERGENCIAL", valor: "1" },
            { chave: "R-302-REGISTRO-BRIDGE", valor: "1" },
            { chave: "R-303-REMOÇÃO-BRIDGE", valor: "1" },
            { chave: "R-304-REGISTRO-BOX", valor: "1" },
            { chave: "R-305-REMOÇÃO-BOX", valor: "1" },
            { chave: "R-306-REGISTRO-TAMPER", valor: "1" },
            { chave: "R-307-REMOCAO-TAMPER", valor: "1" },
            { chave: "R-308-FALHA-ENVIO-CONFIG", valor: "1" },
            { chave: "R-309-ACTION-UPDATE-USERS", valor: "1" },
            { chave: "R-310-FINALIZADO-UPDATE-USERS", valor: "1" },
            { chave: "R-311-DADO-USUARIO-INVALIDO", valor: "1" },
            { chave: "R-312-TESTE-BOX-IND", valor: "1" },
            { chave: "R-313-TESTE-BOX-ALL", valor: "1" },
            { chave: "R-314-TESTE-SIRENE", valor: "1" },
            { chave: "SIRENMODE", valor: "0" },
            { chave: "SIRENOFFTIME", valor: "15000" },
            { chave: "SIRENONTIME", valor: "5000" },
            { chave: "SIRENREPEAT", valor: "100" },
            { chave: "TAMPERDISABLESMODULOCKER", valor: "1" },
            { chave: "TIMETOPICK", valor: "30" },
            { chave: "TOTPPINDIGITS", valor: "6" },
            { chave: "TOTPVALIDITYSECONDS", valor: "300" },
            { chave: "KEEPALIVEOFFLINEFACTOR", valor: "2" },
            { chave: "KEEPALIVEOFFLINEMINPOLLINGMS", valor: "2000" },
            { chave: "KEEPALIVEOFFLINEMAXPOLLINGMS", valor: "30000" },
            { chave: "KEEPALIVEONLINEFACTOR", valor: "4" },
            { chave: "KEEPALIVEONLINEMINPOLLINGMS", valor: "5000" },
            { chave: "KEEPALIVEONLINEMAXPOLLINGMS", valor: "300000" },
            { chave: "R-226-ATUALIZAÇÃO-INICIADA", valor: "1" },
            { chave: "R-227-ATUALIZAÇÃO-PROGRESSO", valor: "1" },
            { chave: "R-228-ATUALIZAÇÃO-VERIF-ASSINATURA-INICIADA", valor: "1" },
            { chave: "R-229-ATUALIZAÇÃO-INSTALAÇÃO-INICIADA", valor: "1" },
            { chave: "R-230-ATUALIZAÇÃO-ERRO", valor: "1" },
            { chave: "R-231-ATUALIZAÇÃO-CANCELADA", valor: "1" },
            { chave: "R-232-ATUALIZAÇÃO-FINALIZADA", valor: "1" },
            { chave: "R-233-ONLINE-POWERUP", valor: "1" },
            { chave: "R-234-ONLINE-KEEPALIVE", valor: "1" },
            { chave: "NETWORKDOWNTIMEMAX", valor: "3600000" },
            { chave: "ENABLETAMPERCOVER", valor: "1" },
            { chave: "ENABLETAMPERMCM", valor: "1" },
            { chave: "PASSWORDRETRIES", valor: "1" },
            { chave: "R-235-BRIDGE-POWERUP", valor: "1" },
            { chave: "R-236-OFFLINE-KEEPALIVE", valor: "1" },
            { chave: "R-405-CORREIOS-NO-BOX-AVAILABLE", valor: "1" },
            { chave: "R-406-CORREIOS-NO-BOX-FROM-SIZE-AVAILABLE", valor: "1" },
            { chave: "R-407-CORREIOS-PICKUP", valor: "1" },
            { chave: "R-408-CORREIOS-DELIVERY", valor: "1" },
            { chave: "R-409-CORREIOS-ONLINE", valor: "1" },
            { chave: "R-410-CORREIOS-OFFLINE", valor: "1" },
            { chave: "SIRENMAXTIME", valor: "300" },
            { chave: "DROPOFFAUDIONOFEXECUTIONS", valor: "10" },
            { chave: "DROPOFFAUDIOSPACING", valor: "30" },
            { chave: "PICKUPAUDIONOFEXECUTIONS", valor: "10" },
            { chave: "PICKUPAUDIOSPACING", valor: "30" },
            { chave: "DROPOFFDETECTCLOSEDBOXTIME", valor: "5000" },
            { chave: "PICKUPDETECTCLOSEDBOXTIME", valor: "5000" }
        ],
        description: "Parâmetros operacionais",
        type: [parametroOperacional_update_dto_1.ParametroOperacionalDTO],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => parametroOperacional_update_dto_1.ParametroOperacionalDTO),
    __metadata("design:type", Array)
], ModulockerPatchDTO.prototype, "parametroOperacional", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Parâmetros MCM",
        type: [mcmParameter_update_dto_1.McmParameterDTO],
        example: [
            { chave: "VALIDITY ADD USER TOKEN", valor: "1440" },
            { chave: "VIEW QRCODE", valor: "1" },
            { chave: "BLOCK WHATSAPP", valor: "1" },
            { chave: "VALIDITY OPEN MENU ADMIN", valor: "1800000" },
            { chave: "VALIDITY COLLECT", valor: "1800000" },
            { chave: "VALIDITY ADD ITEM", valor: "1800000" },
            { chave: "VALIDITY DOOR COMPLETE OR CANCEL OPERATION", valor: "1800000" },
            { chave: "BLOCK RENEW TRANSACTION", valor: "1" },
            { chave: "NEW APP", valor: "1" },
            { chave: "CHECK NEW USER APP", valor: "0" }
        ]
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => mcmParameter_update_dto_1.McmParameterDTO),
    __metadata("design:type", Array)
], ModulockerPatchDTO.prototype, "mcmParameter", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Lista de boxes",
        type: [nodeTemplate_update_dto_1.TemplateNodeDTO],
        example: [
            {
                "tag": 1,
                "size": "M",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 0,
                "graphSlot": 1,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 2,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 2,
                "graphSlot": 2,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 3,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 3,
                "graphSlot": 3,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 4,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 4,
                "graphSlot": 4,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 5,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 5,
                "graphSlot": 5,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 6,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 6,
                "graphSlot": 6,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 7,
                "size": "M",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 7,
                "graphSlot": 8,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 8,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 9,
                "graphSlot": 9,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 9,
                "size": "GG",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 10,
                "graphSlot": 13,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 10,
                "size": "M",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 14,
                "graphSlot": 15,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 11,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 16,
                "graphSlot": 16,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 12,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 17,
                "graphSlot": 17,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 255,
                "size": "C",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 18,
                "graphSlot": 20,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 13,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 21,
                "graphSlot": 21,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 14,
                "size": "G",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 22,
                "graphSlot": 24,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 15,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 25,
                "graphSlot": 25,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 16,
                "size": "M",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 26,
                "graphSlot": 27,
                "isTamper": false,
                "isReserved": false
            }
        ]
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => nodeTemplate_update_dto_1.TemplateNodeDTO),
    __metadata("design:type", Array)
], ModulockerPatchDTO.prototype, "box", void 0);
//# sourceMappingURL=modulocker-update.dto.js.map