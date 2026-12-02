import { Global, Module } from "@nestjs/common";
import { IntegratorService } from "./integrator.service";
import { HttpModule } from "@nestjs/axios";
import { IntegratorCoreService } from "./integrator-core.service";
import { IntegratorUserService } from "./integrator-user.service";
import { IntegratorUserMcmService } from "./integrator-user-mcm.service";
import { IntegratorMcmService } from "./integrator-mcm.service";
import { IntegratorTransactionService } from "./integrator-transaction.service";
import { McmHttpClientHelper } from "src/common/helper/mcm-http-client.helper";

@Global()
@Module({    
    imports: [ HttpModule, ],
    providers: [ 
        IntegratorService,
        IntegratorCoreService,
        IntegratorUserService,
        IntegratorUserMcmService,
        IntegratorMcmService,
        IntegratorTransactionService,
        McmHttpClientHelper, 
    ],
    exports: [ IntegratorService, ]
})
export class IntegratorServiceModule {}
