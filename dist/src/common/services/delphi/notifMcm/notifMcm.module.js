"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotifMcmServiceModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const notifMcm_service_1 = require("./notifMcm.service");
const MlNotifMcm_entity_1 = require("../../../models/delphi/MlNotifMcm/MlNotifMcm.entity");
let NotifMcmServiceModule = class NotifMcmServiceModule {
};
exports.NotifMcmServiceModule = NotifMcmServiceModule;
exports.NotifMcmServiceModule = NotifMcmServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                MlNotifMcm_entity_1.MlNotifMcm,
            ], database_con_names_1.DatabaseConnection.Legacy)
        ],
        providers: [
            notifMcm_service_1.NotifMcmService,
        ],
        exports: [
            notifMcm_service_1.NotifMcmService
        ]
    })
], NotifMcmServiceModule);
//# sourceMappingURL=notifMcm.module.js.map