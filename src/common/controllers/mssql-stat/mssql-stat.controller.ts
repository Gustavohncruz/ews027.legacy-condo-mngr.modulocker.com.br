import { Controller } from "@nestjs/common";
import { MssqlMetricsService } from "src/common/services/delphi/mssql-stats/mssql-stats.service";

@Controller({
    path: "mssqlstat",
    version: '1'
})
export class MssqlStatController {

    constructor(
        private readonly msslStatService: MssqlMetricsService,
    ){}
}