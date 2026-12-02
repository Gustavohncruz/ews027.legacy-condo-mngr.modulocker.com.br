import { CallHandler, Controller, ExecutionContext, INestApplication, INestMicroservice, Injectable, Module, NestInterceptor, VersioningType } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR, NestFactory } from '@nestjs/core';
import { MessagePattern, Payload, Transport } from '@nestjs/microservices';
import Redis from 'ioredis';
import * as request from 'supertest';
import { GenericContainer, StartedTestContainer, Wait } from 'testcontainers';
import { CondoAdminKpiController } from 'src/common/controllers/condo-admin-kpi/condo-admin-kpi.controller';
import { HealthController } from 'src/Health/health.controller';
import { CondoAdminKpiService } from 'src/common/services/delphi/condo-admin/condo-admin-kpi.service';
import { ServicesAuthModule } from 'src/components/ec011.services-auth.modulocker.com.br/services-auth.module';
import { AUTHZ_ROUTES_RECONCILE_CMD } from 'src/components/ec011.services-auth.modulocker.com.br/routes/routes-reconciler.service';
import { canonicalPath, signContext, signingString } from 'src/components/ec011.services-auth.modulocker.com.br/strategies/auth-signature';
import { IAuthUser } from 'src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface';

/**
 * O `ServicesAuthModule` do ec011 com um controller real do ews027, **Redis 7** e **RabbitMQ 4.1** reais.
 *
 * O Kong é simulado pelos headers assinados (`X-Auth-Context` e `X-Auth-Signature`) e a sessão é gravada
 * como o ews002 grava: núcleo em `authz:<uuid>` e extensão em `authz:ext:<uuid>:<ver>`. O `condoIds` do
 * gestor só existe na extensão, e é ele que restringe o escopo dos KPIs.
 */

jest.setTimeout(300_000);

const KID = 'k1';
const SECRET = 'segredo-de-teste';
const UNAUTHORIZED = { statusCode: 401, message: 'Não autorizado' };

const received: { user?: IAuthUser; scope?: string[] } = {};
const reconciled: any[] = [];

@Injectable()
class CaptureUserInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler) {
        received.user = context.switchToHttp().getRequest().user;
        return next.handle();
    }
}

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
        ServicesAuthModule,
    ],
    controllers: [CondoAdminKpiController, HealthController],
    providers: [
        {
            provide: CondoAdminKpiService,
            useValue: { read: async (_filters: unknown, scope: string[]) => { received.scope = scope; return { scope }; } },
        },
        { provide: APP_INTERCEPTOR, useClass: CaptureUserInterceptor },
    ],
})
class SmokeModule { }

/**
 * Stub do `ews002_routesReconcile` na fila do `busUserClient`.
 */
@Controller()
class ReconcileStubController {
    @MessagePattern({ cmd: AUTHZ_ROUTES_RECONCILE_CMD })
    reconcile(@Payload() payload: any) {
        reconciled.push(payload);
        return { code: 200, message: 'ok', payload: { changed: true } };
    }
}

@Module({ controllers: [ReconcileStubController] })
class ReconcileStubModule { }

function encode(value: unknown): string {
    return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

describe('ServicesAuthModule do ec011 no ews027 (integração · Redis e RabbitMQ)', () => {

    let redisContainer: StartedTestContainer;
    let rabbitContainer: StartedTestContainer;
    let redis: Redis;
    let stub: INestMicroservice;
    let app: INestApplication;

    const uuid = '9b1f2c1e-0000-4000-8000-000000000027';
    const condoIds = ['5a3c6c4e-0000-4000-8000-00000000000a', '5a3c6c4e-0000-4000-8000-00000000000b'];
    const pages = [{ id: 'p1', idx: 1, path: '/condo', name: 'Condo', description: 'd' }];
    const core = {
        v: 1, ver: 3, id: uuid, accountId: 'acc-2', accountType: 2, profileId: 'prof-2', profile: 'Gestor',
        name: 'Fulano de Tal', email: 'fulano@example.com', phone: '+5511999990000', isHandi: true, receiveOnRegularBoxes: false,
    };

    function signed(method: string, url: string, context = encode(core)) {
        const iat = Math.floor(Date.now() / 1000);
        const sig = signContext(Buffer.from(SECRET), signingString(iat, method, canonicalPath(url), context));
        return request(app.getHttpServer())[method.toLowerCase()](url)
            .set('Authorization', 'Bearer jwt.do.usuario')
            .set('X-Auth-Context', context)
            .set('X-Auth-Signature', `v1;kid=${KID};iat=${iat};sig=${sig}`);
    }

    beforeAll(async () => {

        [redisContainer, rabbitContainer] = await Promise.all([
            new GenericContainer('redis:7-alpine')
                .withExposedPorts(6379)
                .withWaitStrategy(Wait.forLogMessage('Ready to accept connections'))
                .start(),
            new GenericContainer('rabbitmq:4.1-management')
                .withEnvironment({ RABBITMQ_DEFAULT_USER: 'test', RABBITMQ_DEFAULT_PASS: 'test' })
                .withExposedPorts(5672)
                .withWaitStrategy(Wait.forLogMessage('Server startup complete'))
                .withStartupTimeout(120_000)
                .start(),
        ]);

        process.env.REDIS_HOST = redisContainer.getHost();
        process.env.REDIS_PORT = String(redisContainer.getMappedPort(6379));
        delete process.env.REDIS_PASSWORD;
        process.env.RABBIT_USER = 'test';
        process.env.RABBIT_PASSWORD = 'test';
        process.env.RABBIT_HOST = rabbitContainer.getHost();
        // o amqplib deste serviço negocia frame_max 4096 por padrão, e o RabbitMQ 4.1 recusa abaixo de 8192;
        // a query vai junto da porta porque o ec011 monta a URL com `${RABBIT_HOST}:${RABBIT_PORT}`
        process.env.RABBIT_PORT = `${rabbitContainer.getMappedPort(5672)}?frameMax=131072`;
        process.env.AUTHZ_CONTEXT_KEYS = `${KID}:${SECRET}`;
        process.env.AUTHZ_SERVICE_NAME = 'ews027';
        process.env.AUTHZ_BUILD = '7';

        redis = new Redis({ host: process.env.REDIS_HOST, port: Number(process.env.REDIS_PORT) });

        stub = await NestFactory.createMicroservice(ReconcileStubModule, {
            logger: false,
            transport: Transport.RMQ,
            options: {
                urls: [`amqp://test:test@${process.env.RABBIT_HOST}:${process.env.RABBIT_PORT}`],
                queue: 'user.message.bus',
                queueOptions: { durable: true },
            },
        });
        await stub.listen();

        app = await NestFactory.create(SmokeModule, { logger: false });
        app.enableVersioning({ type: VersioningType.URI });
        await app.init();
    });

    afterAll(async () => {
        await app?.close();
        await stub?.close();
        redis?.disconnect();
        await Promise.all([redisContainer?.stop(), rabbitContainer?.stop()]);
    });

    beforeEach(async () => {
        await redis.flushall();
        received.user = undefined;
        received.scope = undefined;
    });

    it('com os headers assinados o controller recebe o IAuthUser, e o condoIds vem da extensão', async () => {

        await redis.set(`authz:${uuid}`, JSON.stringify({ ...core, endpoints: ['GET$condo-admin/kpis'] }));
        await redis.set(`authz:ext:${uuid}:${core.ver}`, JSON.stringify({ pages, refreshToken: 'refresh-token-1', condoIds }));

        const response = await signed('GET', '/v1/condo-admin/kpis?period=24h').expect(200);

        expect(response.body).toEqual({ scope: condoIds });
        expect(received.scope).toEqual(condoIds);
        expect(received.user).toStrictEqual({
            id: uuid,
            name: 'Fulano de Tal',
            phone: '+5511999990000',
            email: 'fulano@example.com',
            isHandi: true,
            receiveOnRegularBoxes: false,
            accountType: 2,
            accountId: 'acc-2',
            pages,
            endPoints: [],
            accountArgs: undefined,
            token: 'jwt.do.usuario',
            refreshToken: 'refresh-token-1',
            condoIds,
            hydrated: undefined,
        });
    });

    it('extensão sem condoIds deixa o gestor sem condomínio nenhum', async () => {

        await redis.set(`authz:ext:${uuid}:${core.ver}`, JSON.stringify({ pages, refreshToken: 'refresh-token-1', condoIds: null }));

        await signed('GET', '/v1/condo-admin/kpis').expect(200, { scope: [] });
        expect(received.user?.condoIds).toBeUndefined();
    });

    it('sem os headers do Kong dá 401', async () => {

        await redis.set(`authz:ext:${uuid}:${core.ver}`, JSON.stringify({ pages, refreshToken: 'refresh-token-1', condoIds }));

        await request(app.getHttpServer())
            .get('/v1/condo-admin/kpis')
            .set('Authorization', 'Bearer jwt.do.usuario')
            .expect(401, UNAUTHORIZED);
        expect(received.scope).toBeUndefined();
    });

    it('extensão ausente no Redis dá 401', async () => {

        await signed('GET', '/v1/condo-admin/kpis').expect(401, UNAUTHORIZED);
    });

    it('o health continua aberto sem header', async () => {

        await request(app.getHttpServer()).get('/health').expect(200, { status: 'UP' });
    });

    it('publica o registro das rotas para o ews002', async () => {

        const started = Date.now();
        while (!reconciled.length && Date.now() - started < 30_000)
            await new Promise((resolve) => setTimeout(resolve, 100));

        expect(reconciled[0]).toMatchObject({ service: 'ews027', build: 7 });
        expect(reconciled[0].routes).toContainEqual({ m: 'GET', t: 'condo-admin/kpis', r: 'condo-admin/kpis', public: false, guarded: true });
        expect(reconciled[0].routes.some((route: any) => route.t === 'health')).toBe(false);
    });
});
