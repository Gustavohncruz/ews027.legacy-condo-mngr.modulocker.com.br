import { DataSource } from "typeorm";
import { AppManagerAccessRequest, AppManagerAccessRow } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppBffManagerAccessService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    read(request: AppManagerAccessRequest): Promise<AppManagerAccessRow[]>;
}
