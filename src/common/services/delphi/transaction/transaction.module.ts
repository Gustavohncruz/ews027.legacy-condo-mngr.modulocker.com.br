import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { TransactionService } from "./transaction.service";
import { MlTransacao } from "src/common/models/delphi/MlTransacao/MlTransacao.entity";
import { MlCredencial } from "src/common/models/delphi/MlCredencial/MlCredencial.entity";
import { MlLocacao } from "src/common/models/delphi/MlLocacao/MlLocacao.entity";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { MlUsuario } from "src/common/models/delphi/MlUsuario/MlUsuario.entity";
import { MlBox } from "src/common/models/delphi/MlBox/MlBox.entity";

@Module({
    imports: [
        TypeOrmModule.forFeature(
            [
                MlTransacao,
                MlCredencial,
                MlLocacao,
                MlMcm,
                MlUsuario,
                MlBox
                
            ],
            DatabaseConnection.Legacy,
        )
    ],
    providers: [
        TransactionService,
    ],
    exports: [
        TransactionService
    ]
})
export class TransactionServiceModule { }