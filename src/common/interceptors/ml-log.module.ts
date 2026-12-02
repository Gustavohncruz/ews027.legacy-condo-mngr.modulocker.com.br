import { Module } from "@nestjs/common";
import { RpcErrorLoggerInterceptor } from "./ml-log.interceptors";

@Module({
    providers:[
        RpcErrorLoggerInterceptor
    ],
    exports:[
        RpcErrorLoggerInterceptor
    ]
})
export class MbLogModule {}