import { DataSource } from "typeorm";
import { AppBffAppVersion, AppBffAppVersionReadRequest, AppBffUserVersionSaveRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppBffAppVersionService {
    private readonly dataSource;
    private readonly logger;
    private static readonly keys;
    private static readonly REST_SOURCE_APP;
    constructor(dataSource: DataSource);
    readAppVersion(request: AppBffAppVersionReadRequest): Promise<AppBffAppVersion>;
    saveUserVersion(request: AppBffUserVersionSaveRequest): Promise<void>;
    private parameter;
}
