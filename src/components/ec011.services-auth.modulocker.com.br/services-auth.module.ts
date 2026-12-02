
import { PassportModule } from "@nestjs/passport";
import { ModulockerAuthService } from "./services-auth.service";
import { Global, Module } from "@nestjs/common";
import { MemStorageModule } from "src/common/providers/memStorage/mem-storage.module";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { JwtModule } from "@nestjs/jwt";

@Global()
@Module({
    imports:[
        PassportModule,
        MemStorageModule,
        JwtModule.register({
            secret: process.env.JWT_KEY,
            signOptions: {
                expiresIn: +process.env.JWT_EXPIRES*3600 // In seconds...
            }
        }),
    ],
    providers:[
        ModulockerAuthService,
        JwtStrategy
    ],
    exports:[
        ModulockerAuthService
    ]
})
export class ServicesAuthModule {}