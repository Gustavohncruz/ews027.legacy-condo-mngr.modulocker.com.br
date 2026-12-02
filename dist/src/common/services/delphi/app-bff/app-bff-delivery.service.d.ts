import { DataSource } from "typeorm";
import { AppBffDelivery, AppBffDeliveryReadRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { AppBffStatusService } from "./app-bff-status.service";
export declare class AppBffDeliveryService {
    private readonly dataSource;
    private readonly status;
    private readonly logger;
    private static readonly OPEN_STATES;
    constructor(dataSource: DataSource, status: AppBffStatusService);
    readDeliveries(request: AppBffDeliveryReadRequest): Promise<AppBffDelivery[]>;
    private toDelivery;
    private modulockerDescription;
    private toIso;
}
