import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as dotenv from 'dotenv'
import * as express from 'express'; // Importe o Express
import * as moment from 'moment-timezone';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { MessageBusClientsQueues } from './components/ec016.message.bus.modulocker.com.br/message-bus-services';
import { RpcErrorLoggerInterceptor } from './common/interceptors/ml-log.interceptors';
import { MainModule } from './main.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { rabbitConnectionManagerOptions } from './common/constants/rabbit-connection';

function logo() {
    Logger.log(
        `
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
` )
}

async function bootstrap() {
    dotenv.config();
    const app = await NestFactory.create(MainModule, { cors: true });

    

    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
        })
    );

    const config = new DocumentBuilder()
    .setTitle('API Modulocker Condomínios Legado')
    .setDescription('Documentação da API Modulocker Condomínios Legado')
    .setVersion('1.0')
    .build();
    
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/doc', app, document,{
        swaggerOptions: { defaultModelsExpandDepth: -1 },
    }); 

    app.enableVersioning({
        type: VersioningType.URI,
    });

    moment.tz.setDefault(process.env.TZ || 'America/Sao_Paulo');

    app.use(express.json({ limit: '20mb' }));

    // Conectar a aplicação como cliente de microserviço (para enviar mensagens)
    app.connectMicroservice<MicroserviceOptions>({
        transport: Transport.RMQ, // RabbitMQ
        options: {
            urls: [`amqp://${process.env.RABBIT_USER}:${process.env.RABBIT_PASSWORD}@${process.env.RABBIT_HOST}:${process.env.RABBIT_PORT}`],
            //queue: MessageBusClientsQueues.busEws027ClientQueue,
            queue: 'ews027.message.bus',//***
            queueOptions: {
                durable: true,
            },
            socketOptions: rabbitConnectionManagerOptions,
        },
    });

    // Iniciar os microserviços
    await app.startAllMicroservices();
     
    await app.listen(+process.env.PORT);  

    app.useGlobalInterceptors(new RpcErrorLoggerInterceptor());

    logo();
    Logger.log(`Rodando na porta:${+process.env.PORT}`);
}

bootstrap();




