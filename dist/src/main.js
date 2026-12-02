"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const dotenv = require("dotenv");
const express = require("express");
const moment = require("moment-timezone");
const microservices_1 = require("@nestjs/microservices");
const ml_log_interceptors_1 = require("./common/interceptors/ml-log.interceptors");
const main_module_1 = require("./main.module");
const swagger_1 = require("@nestjs/swagger");
const rabbit_connection_1 = require("./common/constants/rabbit-connection");
function logo() {
    common_1.Logger.log(`
 ███▄ ▄███▓ ▒█████  ▓█████▄  █    ██  ██▓     ▒█████   ▄████▄   ██ ▄█▀▓█████  ██▀███  
 ▓██▒▀█▀ ██▒▒██▒  ██▒▒██▀ ██▌ ██  ▓██▒▓██▒    ▒██▒  ██▒▒██▀ ▀█   ██▄█▒ ▓█   ▀ ▓██ ▒ ██▒
 ▓██    ▓██░▒██░  ██▒░██   █▌▓██  ▒██░▒██░    ▒██░  ██▒▒▓█    ▄ ▓███▄░ ▒███   ▓██ ░▄█ ▒
 ▒██    ▒██ ▒██   ██░░▓█▄   ▌▓▓█  ░██░▒██░    ▒██   ██░▒▓▓▄ ▄██▒▓██ █▄ ▒▓█  ▄ ▒██▀▀█▄  
 ▒██▒   ░██▒░ ████▓▒░░▒████▓ ▒▒█████▓ ░██████▒░ ████▓▒░▒ ▓███▀ ░▒██▒ █▄░▒████▒░██▓ ▒██▒
 ░ ▒░   ░  ░░ ▒░▒░▒░  ▒▒▓  ▒ ░▒▓▒ ▒ ▒ ░ ▒░▓  ░░ ▒░▒░▒░ ░ ░▒ ▒  ░▒ ▒▒ ▓▒░░ ▒░ ░░ ▒▓ ░▒▓░
 ░  ░      ░  ░ ▒ ▒░  ░ ▒  ▒ ░░▒░ ░ ░ ░ ░ ▒  ░  ░ ▒ ▒░   ░  ▒   ░ ░▒ ▒░ ░ ░  ░  ░▒ ░ ▒░
 ░      ░   ░ ░ ░ ▒   ░ ░  ░  ░░░ ░ ░   ░ ░   ░ ░ ░ ▒  ░        ░ ░░ ░    ░     ░░   ░ 
        ░       ░ ░     ░       ░         ░  ░    ░ ░  ░ ░      ░  ░      ░  ░   ░     
                      ░                                ░                               
`);
}
async function bootstrap() {
    dotenv.config();
    const app = await core_1.NestFactory.create(main_module_1.MainModule, { cors: true });
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
    }));
    const config = new swagger_1.DocumentBuilder()
        .setTitle('API Modulocker Condomínios Legado')
        .setDescription('Documentação da API Modulocker Condomínios Legado')
        .setVersion('1.0')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/doc', app, document, {
        swaggerOptions: { defaultModelsExpandDepth: -1 },
    });
    app.enableVersioning({
        type: common_1.VersioningType.URI,
    });
    moment.tz.setDefault(process.env.TZ || 'America/Sao_Paulo');
    app.use(express.json({ limit: '20mb' }));
    app.connectMicroservice({
        transport: microservices_1.Transport.RMQ,
        options: {
            urls: [`amqp://${process.env.RABBIT_USER}:${process.env.RABBIT_PASSWORD}@${process.env.RABBIT_HOST}:${process.env.RABBIT_PORT}`],
            queue: 'ews027.message.bus',
            queueOptions: {
                durable: true,
            },
            socketOptions: rabbit_connection_1.rabbitConnectionManagerOptions,
        },
    });
    await app.startAllMicroservices();
    await app.listen(+process.env.PORT);
    app.useGlobalInterceptors(new ml_log_interceptors_1.RpcErrorLoggerInterceptor());
    logo();
    common_1.Logger.log(`Rodando na porta:${+process.env.PORT}`);
}
bootstrap();
//# sourceMappingURL=main.js.map