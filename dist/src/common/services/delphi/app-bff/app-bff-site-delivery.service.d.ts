import { DataSource } from "typeorm";
import { AppBffSiteDelivery, AppBffSiteDeliveryReadRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { AppBffStatusService } from "./app-bff-status.service";
export declare class AppBffSiteDeliveryService {
    private readonly dataSource;
    private readonly status;
    private static readonly DEFAULT_STATES;
    private static readonly OCUPAM_A_CAIXA;
    constructor(dataSource: DataSource, status: AppBffStatusService);
    readDeliveries(request: AppBffSiteDeliveryReadRequest): Promise<AppBffSiteDelivery[]>;
    private oneRowPerDelivery;
    private toDelivery;
    private statesOf;
    private modulockerFilter;
    private boxSizeFilter;
    private searchFilter;
    private inList;
    private bind;
    private toIso;
}
