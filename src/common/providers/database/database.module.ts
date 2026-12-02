import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from "@nestjs/config";
import { Global, Module } from "@nestjs/common";
import { MlBox } from 'src/common/models/delphi/MlBox/MlBox.entity';
import { MlStBox } from 'src/common/models/delphi/MlStatusBox/MLSTBOX.entity';
import { MlMcm } from 'src/common/models/delphi/MlMcm/MlMcm.entity';
import { MlEnderecoModel } from 'src/common/models/delphi/MlEndereco/MlEndereco.entity';
import { MlCidadeModel } from 'src/common/models/delphi/MlEndereco/MlCidade.entity';
import { MlUfModel } from 'src/common/models/delphi/MlEndereco/MlUf.entity';
import { MlInstall } from 'src/common/models/delphi/Condo/condo.entity';
import { MlOwner } from 'src/common/models/delphi/MlOwner/MlOwner.entity';
import { MlTipoComplemento } from 'src/common/models/delphi/MlTipoComplemento/MlTipoComplemento.entity';
import { MlComplemento } from 'src/common/models/delphi/MlComplemento/MlComplemento.entity';
import { MlMcmMlTipoComplemento } from 'src/common/models/delphi/MlMcmMlTipoComplemento/MlMcmMlTipoComplemento.entity';
import { DatabaseConnection } from 'src/common/constants/database-con-names';
import { MlGrupoUsuario } from 'src/common/models/delphi/MlGrupoUsuario/MlGrupoUsuario.entity';
import { MlGrupoUsuario_MlUsuario } from 'src/common/models/delphi/MlGrupoUsuario_MlUsuario/MlGrupoUsuario_MlUsuario.entity';
import { MlGrupoUsuarioBackOffice } from 'src/common/models/delphi/MlGrupoUsuarioBackOffice/MlGrupoUsuarioBackOffice.entity';
import { MlIntegrador } from 'src/common/models/delphi/MlIntegrador/MlIntegrador.entity';
import { MlMcmParameter } from 'src/common/models/delphi/MlMcmParameter/MlMcmParameter.entity';
import { MlModule } from 'src/common/models/delphi/MlModule/MlModule.entity';
import { MlOwnerMlTipoComplemento } from 'src/common/models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity';
import { MlTemplateBoxDetail } from 'src/common/models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity';
import { MlUnidadeLogica } from 'src/common/models/delphi/MlUnidadeLogica/MlUnidadelogica.entity';
import { MlUsuario } from 'src/common/models/delphi/MlUsuario/MlUsuario.entity';
import { Modulocker } from 'src/common/models/delphi/MlMcm/Modulocker.entity';
import { MlParame } from 'src/common/models/delphi/MlParame/MlParame.entity';
import { MlOwnerUnidadeLogica } from 'src/common/models/delphi/MlOwnerUnidadeLogica/MlOwnerUnidadeLogica.entity';
import { MlUsuarioMlEndereco } from 'src/common/models/delphi/MlUsuarioMlEndereco/MlUsuarioMlEndereco.entity';
import { MlUsuarioAdmAcesso } from 'src/common/models/delphi/MlUsuarioAdmAcesso/MlUsuarioAdmAcesso.entity';
import { MlParametroOperacional } from 'src/common/models/delphi/MlParametroOperacional/MlParametroOperacional.entity';
import { MlTamanhoBox } from 'src/common/models/delphi/MlTamanhoBox/MlTamanhoBox.entity';
import { SyncableLegacyModel } from 'src/components/ec020.syncable.modulocker.com.br/entity/syncable-legacy.entity';
import { MlMcmComplementoPadrao } from 'src/common/models/delphi/MlMcmComplementoPadrao/MlMcmComplementoPadrao.entity';
import { MlLocacao } from 'src/common/models/delphi/MlLocacao/MlLocacao.entity';
import { MlTransacao } from 'src/common/models/delphi/MlTransacao/MlTransacao.entity';
import { MlCredencial } from 'src/common/models/delphi/MlCredencial/MlCredencial.entity';

@Global()
@Module({
    imports: [
        // Sql Server Connection
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            name: DatabaseConnection.Legacy,
            useFactory: (configService: ConfigService): TypeOrmModuleOptions => {

                return ({
                    name: DatabaseConnection.Legacy,
                    type: 'mssql',
                    host: configService.get<string>('DATABASE_HOST_LEGACY'),
                    port: +configService.get<string>('DATABASE_PORT_LEGACY'),
                    username: configService.get<string>('DATABASE_USER_LEGACY'),
                    password: configService.get<string>('DATABASE_PASSWORD_LEGACY'),
                    database: configService.get<string>('DATABASE_DB_LEGACY'),
                    entities: DatabaseModule.SqlServerEntities,
                    synchronize: false,
                    logging: false,
                    // O padrão do driver é 15s, e a leitura paginada de encomendas do
                    // legado (MLTRANSACAO + a trilha MLLOGTRANSACAO da página) estoura
                    // esse teto em install grande — o erro chega como
                    // `QueryFailedError: Timeout: Request failed to complete in 15000ms`.
                    // 55s fica logo abaixo do `timeout(60000)` que o cliente do bus impõe
                    // em `getDeliveries`, para o erro de query aparecer antes do RPC cair.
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
                })
            },
            inject: [
                ConfigService
            ],
        }),

        // // Postgres Connection
        // TypeOrmModule.forRootAsync({
        //     imports: [ ConfigModule ],
        //     name: DatabaseConnection.Postgres,
        //     useFactory: (configService: ConfigService): TypeOrmModuleOptions => ({
        //         name: DatabaseConnection.Postgres,
        //         type: 'postgres',
        //         host: configService.get<string>('DATABASE_HOST'),
        //         port: +configService.get<string>('DATABASE_PORT'),
        //         username: configService.get<string>('DATABASE_USER'),
        //         password: configService.get<string>('DATABASE_PASSWORD'),
        //         database: configService.get<string>('DATABASE_DB'),
        //         entities: DatabaseModule.PostgresEntities,
        //         synchronize: false,
        //         logging: false,
        //         uuidExtension: 'uuid-ossp',
        //         poolSize: 20,
        //         applicationName: configService.get<string>('DATABASE_DB'),
        //         migrationsRun: false
        //     }),
        //     inject: [
        //         ConfigService
        //     ],
        // }),

        TypeOrmModule.forFeature(DatabaseModule.SqlServerEntities, DatabaseConnection.Legacy),
        // TypeOrmModule.forFeature(DatabaseModule.PostgresEntities, DatabaseConnection.Postgres)
    ],
    exports: [
        TypeOrmModule.forFeature(DatabaseModule.SqlServerEntities, DatabaseConnection.Legacy),
        // TypeOrmModule.forFeature(DatabaseModule.PostgresEntities, DatabaseConnection.Postgres)
    ]
})
export class DatabaseModule {

    public static SqlServerEntities: any[] = [
        MlStBox,
        MlBox,
        MlMcm,
        MlEnderecoModel,
        MlCidadeModel,
        MlUfModel,
        MlInstall,
        MlOwner,
        MlTipoComplemento,
        MlComplemento,
        MlMcmMlTipoComplemento,
        MlGrupoUsuario,
        MlGrupoUsuario_MlUsuario,
        MlGrupoUsuarioBackOffice,
        MlIntegrador,
        MlMcmParameter,
        MlModule,
        MlOwner,
        MlOwnerMlTipoComplemento,
        MlTemplateBoxDetail,
        MlUnidadeLogica,
        MlUsuario,
        Modulocker,
        MlParame,
        MlOwnerUnidadeLogica,
        MlUsuarioMlEndereco,
        MlUsuarioAdmAcesso,
        MlParametroOperacional,
        MlTamanhoBox,
        SyncableLegacyModel,
        MlMcmComplementoPadrao,
        MlTransacao,
        MlLocacao,
        MlCredencial
    ]

    public static PostgresEntities: any[] = [

    ];
}
