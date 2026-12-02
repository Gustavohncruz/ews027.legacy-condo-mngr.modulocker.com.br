"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserServiceModule = void 0;
const common_1 = require("@nestjs/common");
const user_service_1 = require("./user.service");
const user_identity_service_1 = require("./user-identity.service");
const message_bus_module_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/message-bus.module");
const typeorm_1 = require("@nestjs/typeorm");
const MlUsuario_entity_1 = require("../../../models/delphi/MlUsuario/MlUsuario.entity");
const condo_entity_1 = require("../../../models/delphi/Condo/condo.entity");
const MlMcm_entity_1 = require("../../../models/delphi/MlMcm/MlMcm.entity");
const MlOwner_entity_1 = require("../../../models/delphi/MlOwner/MlOwner.entity");
const MlEndereco_entity_1 = require("../../../models/delphi/MlEndereco/MlEndereco.entity");
const MlOwnerMlTipoComplemento_entity_1 = require("../../../models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity");
const MlTemplateBoxDetail_entity_1 = require("../../../models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity");
const database_con_names_1 = require("../../../constants/database-con-names");
const frontend_cad_user_service_1 = require("./frontend-cad-user.service");
const axios_1 = require("@nestjs/axios");
let UserServiceModule = class UserServiceModule {
};
exports.UserServiceModule = UserServiceModule;
exports.UserServiceModule = UserServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            axios_1.HttpModule,
            message_bus_module_1.MessageBusModule,
            typeorm_1.TypeOrmModule.forFeature([
                MlUsuario_entity_1.MlUsuario,
                MlMcm_entity_1.MlMcm,
                condo_entity_1.MlInstall,
                MlOwner_entity_1.MlOwner,
                MlEndereco_entity_1.MlEnderecoModel,
                MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento,
                MlTemplateBoxDetail_entity_1.MlTemplateBoxDetail,
            ], database_con_names_1.DatabaseConnection.Legacy)
        ],
        providers: [
            user_service_1.UserService,
            user_identity_service_1.UserIdentityService,
            frontend_cad_user_service_1.FrontendCadUserService,
        ],
        exports: [
            user_service_1.UserService,
            user_identity_service_1.UserIdentityService,
            frontend_cad_user_service_1.FrontendCadUserService,
        ]
    })
], UserServiceModule);
//# sourceMappingURL=user.module.js.map