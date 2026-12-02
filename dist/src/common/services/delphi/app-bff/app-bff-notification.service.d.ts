import { DataSource } from "typeorm";
import { AppBffNotificationReadRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppBffNotificationService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    acknowledge(request: AppBffNotificationReadRequest): Promise<boolean>;
}
