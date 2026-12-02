# ec022.audit-log

Componente compartilhado de audit log para os serviços do ecossistema Modulocker.

## Arquitetura

```
HTTP request ──► JwtAuthGuard ──► AuditContextInterceptor
                                    │ popula AsyncLocalStorage com ISessionSnapshot
                                    ▼
Controller ──► Service ──► Repository (TypeORM)
   │                           │
   │                           ▼
   │                afterInsert / afterUpdate / afterRemove
   │                           │
   │                           ▼
   │                AuditLogSubscriber (consulta registry)
   ▼                           │
AuditHttpInterceptor           │
(handler com @AuditHttp)       │
   │                           │
   └───────────┬───────────────┘
               ▼
       AuditLogProducer (publica no exchange `audit.log`)
               │
               ▼
       ews004 (consome e persiste em tbl_005_audit_log)
```

## Uso — auditoria automática de entidade (CREATE/UPDATE/REMOVE)

```ts
import { AuditLogProducerModule, AuditOperation } from './components/ec022.audit-log.modulocker.com.br';
import { UserModel } from './.../user.entity';
import { CompanyModel } from './.../company.entity';

@Module({
  imports: [
    AuditLogProducerModule.forRoot({
      serviceName: 'ews002',
      entities: [
        { entity: UserModel,    events: [AuditOperation.CREATE, AuditOperation.UPDATE, AuditOperation.REMOVE], ignoreFields: ['password', 'salt'], description: 'Cadastro de usuário' },
        { entity: CompanyModel, events: [AuditOperation.CREATE, AuditOperation.UPDATE] },
      ],
    }),
  ],
})
export class AppModule {}
```

`description` no `AuditableEntry` é opcional — texto humanizado que vai para todo evento daquela entidade.

## Uso — auditoria de operações HTTP (ACTION/READ)

Para endpoints que **não** mutam entidade local (ex.: comandos remotos a dispositivo, chamadas service-to-service), use o decorator `@AuditHttp`. O `AuditHttpInterceptor` é registrado automaticamente pelo `forRoot` — basta anotar o handler:

```ts
import { AuditHttp, AuditOperation } from './components/ec022.audit-log.modulocker.com.br';

@Post('exec-sql')
@AuditHttp({
    operation: AuditOperation.ACTION,
    entity: 'DeviceExecSql',
    description: 'Executa SQL remoto no dispositivo',
    entityIdFrom: 'body.serialNumber',
    captureResponse: true,
})
async handleExecSql(@Body() dto: DeviceExecSqlDTO) { ... }
```

### Opções do `@AuditHttp`

| Campo | Tipo | Descrição |
|---|---|---|
| `operation` | `AuditOperation` | `ACTION` para comandos de escrita, `READ` para leituras (também aceita CREATE/UPDATE/REMOVE) |
| `entity` | `string` | Nome lógico do recurso (ex.: `DeviceShadow`) |
| `description` | `string \| (req, res) => string` | Texto humanizado, fixo ou dinâmico |
| `entityIdFrom` | `string \| (req, res) => string` | Caminho dot-notation no request (ex.: `body.serialNumber`) ou função |
| `ignoreFields` | `string[]` | Chaves do `requestBody` a omitir |
| `captureResponse` | `boolean` | Se `true`, response vai em `to` (default: `false`) |

Em caso de erro do handler, o evento é publicado mesmo assim com `responseStatus = err.status ?? 500` e o erro é re-arremessado.

### Requisitos no serviço consumidor

- `@golevelup/nestjs-rabbitmq` já instalado (todos os ewsXXX já usam).
- `@nestjs/typeorm` com `TypeOrmModule.forRoot` (apenas se usar o subscriber de entidade).
- Variáveis de ambiente `RABBIT_USER` / `RABBIT_PASSWORD` / `RABBIT_HOST` / `RABBIT_PORT`
  (ou passar `rabbit.uri` no `forRoot`).
- Request populado com sessão de usuário em `req['user-session']` ou `req.user`
  (ou passar `extractSession: (req) => ISessionSnapshot` no `forRoot`).

### Campos obrigatórios vs opcionais da sessão

Obrigatórios: `userId`, `userName`.
Opcionais: `userEmail`, `userRole`.

Operações sem sessão (crons, boot, listeners internos, requests sem JWT) são silenciosamente ignoradas.

## Publicação

Exchange: `audit.log` (topic), routing key `audit.<serviceName>.<entity>.<operation>`.
Somente o **ews004** consome esse exchange.

## Migrations SQL

Aplicar em ordem em `ews004`:

- `001_create_tbl_005_audit_log.up.sql` — cria tabela + enums + índices.
- `002_extend_tbl_005_audit_log.up.sql` — adiciona valores `ACTION`/`READ` no enum + colunas `description`, `httpMethod`, `httpPath`, `requestBody`, `responseStatus`.
