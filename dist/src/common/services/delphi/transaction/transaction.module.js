"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionServiceModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const transaction_service_1 = require("./transaction.service");
const MlTransacao_entity_1 = require("../../../models/delphi/MlTransacao/MlTransacao.entity");
const MlCredencial_entity_1 = require("../../../models/delphi/MlCredencial/MlCredencial.entity");
const MlLocacao_entity_1 = require("../../../models/delphi/MlLocacao/MlLocacao.entity");
const MlMcm_entity_1 = require("../../../models/delphi/MlMcm/MlMcm.entity");
const MlUsuario_entity_1 = require("../../../models/delphi/MlUsuario/MlUsuario.entity");
const MlBox_entity_1 = require("../../../models/delphi/MlBox/MlBox.entity");
let TransactionServiceModule = class TransactionServiceModule {
};
exports.TransactionServiceModule = TransactionServiceModule;
exports.TransactionServiceModule = TransactionServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                MlTransacao_entity_1.MlTransacao,
                MlCredencial_entity_1.MlCredencial,
                MlLocacao_entity_1.MlLocacao,
                MlMcm_entity_1.MlMcm,
                MlUsuario_entity_1.MlUsuario,
                MlBox_entity_1.MlBox
            ], database_con_names_1.DatabaseConnection.Legacy)
        ],
        providers: [
            transaction_service_1.TransactionService,
        ],
        exports: [
            transaction_service_1.TransactionService
        ]
    })
], TransactionServiceModule);
//# sourceMappingURL=transaction.module.js.map