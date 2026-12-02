import { DataSource } from "typeorm";
import { AppBffDeliveryStatus, AppBffDeliveryStatusRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { AppBffStatusService } from "./app-bff-status.service";
export declare class DeliveryStatusEmptyRequestError extends Error {
}
export declare class AppBffDeliveryStatusService {
    private readonly dataSource;
    private readonly status;
    private static readonly MAX_IDS;
    constructor(dataSource: DataSource, status: AppBffStatusService);
    readStatus(request: AppBffDeliveryStatusRequest): Promise<AppBffDeliveryStatus[]>;
}
