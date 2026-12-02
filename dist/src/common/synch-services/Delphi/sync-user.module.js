"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableUserModule = void 0;
const typeorm_1 = require("@nestjs/typeorm");
const MlUsuario_entity_1 = require("../../models/delphi/MlUsuario/MlUsuario.entity");
const user_module_1 = require("../../services/delphi/user/user.module");
const syncable_legacy_entity_1 = require("../../../components/ec020.syncable.modulocker.com.br/entity/syncable-legacy.entity");
const sync_user_service_1 = require("./sync-user.service");
const common_1 = require("@nestjs/common");
const database_con_names_1 = require("../../constants/database-con-names");
const sync_user_update_service_1 = require("./sync-user-update.service");
let SyncableUserModule = class SyncableUserModule {
};
exports.SyncableUserModule = SyncableUserModule;
exports.SyncableUserModule = SyncableUserModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([MlUsuario_entity_1.MlUsuario, syncable_legacy_entity_1.SyncableLegacyModel], database_con_names_1.DatabaseConnection.Legacy),
            user_module_1.UserServiceModule
        ],
        providers: [
            sync_user_service_1.SyncUserService,
            sync_user_update_service_1.SyncUserUpdateService
        ],
    })
], SyncableUserModule);
//# sourceMappingURL=sync-user.module.js.map