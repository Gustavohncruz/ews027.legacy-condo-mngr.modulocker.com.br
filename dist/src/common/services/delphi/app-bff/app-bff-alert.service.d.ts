import { DataSource } from "typeorm";
import { AppBffAlert, AppBffAlertReadRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppBffAlertService {
    private readonly dataSource;
    private readonly logger;
    private static readonly APP_ACTIVE;
    constructor(dataSource: DataSource);
    readAlerts(request: AppBffAlertReadRequest): Promise<AppBffAlert[]>;
    private markAppActive;
    private markAsRead;
    private toAlert;
    private parse;
}
