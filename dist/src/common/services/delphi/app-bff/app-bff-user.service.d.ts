import { DataSource } from "typeorm";
import { AppBffUser, AppBffUserReadRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppBffUserService {
    private readonly dataSource;
    private readonly logger;
    private static readonly COURIER_PARAMETER_KEY;
    constructor(dataSource: DataSource);
    private static withoutBraces;
    readUser(request: AppBffUserReadRequest): Promise<AppBffUser | null>;
    private readScalars;
    private lookupFilter;
    private readCondos;
    private readComplements;
}
