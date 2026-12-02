import { Module } from '@nestjs/common';
import { UseCaseModule } from './common/controllers/use-case.module';
import { ProvidersModule } from './common/providers/providers.module';
import { ConfigModule } from '@nestjs/config';
import { CronJobsModule } from './common/cronjobs/conjobs.module';
import { ListenerModule } from './common/listeners/listeners.module';
import { HealthModule } from './Health/health.module';
import { MessageBusCtrlModule } from './common/mb-controllers/mb-controller.module';
import { MessageBusModule } from './components/ec016.message.bus.modulocker.com.br/message-bus.module';
import { SyncableServiceModule } from './components/ec020.syncable.modulocker.com.br';
import { SyncableUserModule } from './common/synch-services/Delphi/sync-user.module';
import { ServicesAuthModule } from './components/ec011.services-auth.modulocker.com.br/services-auth.module';
import { AuditLogProducerModule } from './components/ec022.audit-log.modulocker.com.br';
import { extractAuditSession } from './common/providers/audit/audit-session.extractor';
import { DatabaseConnection } from './common/constants/database-con-names';
import { BusIntegratorModule } from './common/mb-controllers/integrator/bus-integrator.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env'
        }),
        ProvidersModule,
        // A autenticacao das rotas do console: sessao no Redis, perfil e escopo
        // decididos aqui, do lado da plataforma. O legado nao autoriza ninguem.
        ServicesAuthModule,
        // Toda operacao do console sobre o legado sai daqui com o nome e o id de
        // quem a executou — a base do Delphi nao tem onde guardar essa autoria.
        AuditLogProducerModule.forRoot({
            serviceName: 'ews027',
            entities: [],
            extractSession: extractAuditSession,
            // Este servico registra a conexao com nome e nao tem conexao padrao;
            // sem dizer qual, o subscriber pede um token que nao existe aqui.
            dataSourceName: DatabaseConnection.Legacy,
        }),
        HealthModule,
        UseCaseModule,
        CronJobsModule,
        ListenerModule,
        MessageBusModule,
        MessageBusCtrlModule,
        SyncableServiceModule,    
        SyncableUserModule,
        BusIntegratorModule
    ],
})
export class MainModule { }
