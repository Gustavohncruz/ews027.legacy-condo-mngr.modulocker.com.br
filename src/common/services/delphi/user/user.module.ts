import { Module } from "@nestjs/common";
import { UserService } from "./user.service";
import { UserIdentityService } from "./user-identity.service";
import { MessageBusModule } from "src/components/ec016.message.bus.modulocker.com.br/message-bus.module";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MlUsuario } from "src/common/models/delphi/MlUsuario/MlUsuario.entity";
import { MlInstall } from "src/common/models/delphi/Condo/condo.entity";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { MlOwner } from "src/common/models/delphi/MlOwner/MlOwner.entity";
import { MlEnderecoModel } from "src/common/models/delphi/MlEndereco/MlEndereco.entity";
import { MlOwnerMlTipoComplemento } from "src/common/models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity";
import { MlTemplateBoxDetail } from "src/common/models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { FrontendCadUserService } from "./frontend-cad-user.service";
import { HttpModule } from "@nestjs/axios";


@Module({
    imports: [
        HttpModule,
        MessageBusModule,

        TypeOrmModule.forFeature(
            [
                MlUsuario,
                MlMcm,
                MlInstall,
                MlOwner,
                MlEnderecoModel,
                MlOwnerMlTipoComplemento,
                MlTemplateBoxDetail,
            ],
            DatabaseConnection.Legacy,
        )
    ],
    providers: [
        UserService,
        UserIdentityService,
        FrontendCadUserService,
    ],
    exports: [
        UserService,
        UserIdentityService,
        FrontendCadUserService,
    ]
})
export class UserServiceModule { }