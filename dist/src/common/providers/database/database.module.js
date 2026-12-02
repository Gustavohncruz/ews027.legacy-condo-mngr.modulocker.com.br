"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseModule = void 0;
const typeorm_1 = require("@nestjs/typeorm");
const config_1 = require("@nestjs/config");
const common_1 = require("@nestjs/common");
const MlBox_entity_1 = require("../../models/delphi/MlBox/MlBox.entity");
const MLSTBOX_entity_1 = require("../../models/delphi/MlStatusBox/MLSTBOX.entity");
const MlMcm_entity_1 = require("../../models/delphi/MlMcm/MlMcm.entity");
const MlEndereco_entity_1 = require("../../models/delphi/MlEndereco/MlEndereco.entity");
const MlCidade_entity_1 = require("../../models/delphi/MlEndereco/MlCidade.entity");
const MlUf_entity_1 = require("../../models/delphi/MlEndereco/MlUf.entity");
const condo_entity_1 = require("../../models/delphi/Condo/condo.entity");
const MlOwner_entity_1 = require("../../models/delphi/MlOwner/MlOwner.entity");
const MlTipoComplemento_entity_1 = require("../../models/delphi/MlTipoComplemento/MlTipoComplemento.entity");
const MlComplemento_entity_1 = require("../../models/delphi/MlComplemento/MlComplemento.entity");
const MlMcmMlTipoComplemento_entity_1 = require("../../models/delphi/MlMcmMlTipoComplemento/MlMcmMlTipoComplemento.entity");
const database_con_names_1 = require("../../constants/database-con-names");
const MlGrupoUsuario_entity_1 = require("../../models/delphi/MlGrupoUsuario/MlGrupoUsuario.entity");
const MlGrupoUsuario_MlUsuario_entity_1 = require("../../models/delphi/MlGrupoUsuario_MlUsuario/MlGrupoUsuario_MlUsuario.entity");
const MlGrupoUsuarioBackOffice_entity_1 = require("../../models/delphi/MlGrupoUsuarioBackOffice/MlGrupoUsuarioBackOffice.entity");
const MlIntegrador_entity_1 = require("../../models/delphi/MlIntegrador/MlIntegrador.entity");
const MlMcmParameter_entity_1 = require("../../models/delphi/MlMcmParameter/MlMcmParameter.entity");
const MlModule_entity_1 = require("../../models/delphi/MlModule/MlModule.entity");
const MlOwnerMlTipoComplemento_entity_1 = require("../../models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity");
const MlTemplateBoxDetail_entity_1 = require("../../models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity");
const MlUnidadelogica_entity_1 = require("../../models/delphi/MlUnidadeLogica/MlUnidadelogica.entity");
const MlUsuario_entity_1 = require("../../models/delphi/MlUsuario/MlUsuario.entity");
const Modulocker_entity_1 = require("../../models/delphi/MlMcm/Modulocker.entity");
const MlParame_entity_1 = require("../../models/delphi/MlParame/MlParame.entity");
const MlOwnerUnidadeLogica_entity_1 = require("../../models/delphi/MlOwnerUnidadeLogica/MlOwnerUnidadeLogica.entity");
const MlUsuarioMlEndereco_entity_1 = require("../../models/delphi/MlUsuarioMlEndereco/MlUsuarioMlEndereco.entity");
const MlUsuarioAdmAcesso_entity_1 = require("../../models/delphi/MlUsuarioAdmAcesso/MlUsuarioAdmAcesso.entity");
const MlParametroOperacional_entity_1 = require("../../models/delphi/MlParametroOperacional/MlParametroOperacional.entity");
const MlTamanhoBox_entity_1 = require("../../models/delphi/MlTamanhoBox/MlTamanhoBox.entity");
const syncable_legacy_entity_1 = require("../../../components/ec020.syncable.modulocker.com.br/entity/syncable-legacy.entity");
const MlMcmComplementoPadrao_entity_1 = require("../../models/delphi/MlMcmComplementoPadrao/MlMcmComplementoPadrao.entity");
const MlLocacao_entity_1 = require("../../models/delphi/MlLocacao/MlLocacao.entity");
const MlTransacao_entity_1 = require("../../models/delphi/MlTransacao/MlTransacao.entity");
const MlCredencial_entity_1 = require("../../models/delphi/MlCredencial/MlCredencial.entity");
let DatabaseModule = class DatabaseModule {
};
exports.DatabaseModule = DatabaseModule;
DatabaseModule.SqlServerEntities = [
    MLSTBOX_entity_1.MlStBox,
    MlBox_entity_1.MlBox,
    MlMcm_entity_1.MlMcm,
    MlEndereco_entity_1.MlEnderecoModel,
    MlCidade_entity_1.MlCidadeModel,
    MlUf_entity_1.MlUfModel,
    condo_entity_1.MlInstall,
    MlOwner_entity_1.MlOwner,
    MlTipoComplemento_entity_1.MlTipoComplemento,
    MlComplemento_entity_1.MlComplemento,
    MlMcmMlTipoComplemento_entity_1.MlMcmMlTipoComplemento,
    MlGrupoUsuario_entity_1.MlGrupoUsuario,
    MlGrupoUsuario_MlUsuario_entity_1.MlGrupoUsuario_MlUsuario,
    MlGrupoUsuarioBackOffice_entity_1.MlGrupoUsuarioBackOffice,
    MlIntegrador_entity_1.MlIntegrador,
    MlMcmParameter_entity_1.MlMcmParameter,
    MlModule_entity_1.MlModule,
    MlOwner_entity_1.MlOwner,
    MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento,
    MlTemplateBoxDetail_entity_1.MlTemplateBoxDetail,
    MlUnidadelogica_entity_1.MlUnidadeLogica,
    MlUsuario_entity_1.MlUsuario,
    Modulocker_entity_1.Modulocker,
    MlParame_entity_1.MlParame,
    MlOwnerUnidadeLogica_entity_1.MlOwnerUnidadeLogica,
    MlUsuarioMlEndereco_entity_1.MlUsuarioMlEndereco,
    MlUsuarioAdmAcesso_entity_1.MlUsuarioAdmAcesso,
    MlParametroOperacional_entity_1.MlParametroOperacional,
    MlTamanhoBox_entity_1.MlTamanhoBox,
    syncable_legacy_entity_1.SyncableLegacyModel,
    MlMcmComplementoPadrao_entity_1.MlMcmComplementoPadrao,
    MlTransacao_entity_1.MlTransacao,
    MlLocacao_entity_1.MlLocacao,
    MlCredencial_entity_1.MlCredencial
];
DatabaseModule.PostgresEntities = [];
exports.DatabaseModule = DatabaseModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                name: database_con_names_1.DatabaseConnection.Legacy,
                useFactory: (configService) => {
                    return ({
                        name: database_con_names_1.DatabaseConnection.Legacy,
                        type: 'mssql',
                        host: configService.get('DATABASE_HOST_LEGACY'),
                        port: +configService.get('DATABASE_PORT_LEGACY'),
                        username: configService.get('DATABASE_USER_LEGACY'),
                        password: configService.get('DATABASE_PASSWORD_LEGACY'),
                        database: configService.get('DATABASE_DB_LEGACY'),
                        entities: DatabaseModule.SqlServerEntities,
                        synchronize: false,
                        logging: false,
                        requestTimeout: 55_000,
                        options: {
                            encrypt: true,
                            enableArithAbort: true,
                            trustServerCertificate: true,
                            useUTC: true,
                        },
                        pool: {
                            max: 20,
                        }
                    });
                },
                inject: [
                    config_1.ConfigService
                ],
            }),
            typeorm_1.TypeOrmModule.forFeature(DatabaseModule.SqlServerEntities, database_con_names_1.DatabaseConnection.Legacy),
        ],
        exports: [
            typeorm_1.TypeOrmModule.forFeature(DatabaseModule.SqlServerEntities, database_con_names_1.DatabaseConnection.Legacy),
        ]
    })
], DatabaseModule);
//# sourceMappingURL=database.module.js.map