import { DataSource } from "typeorm";
import { AppBffDeliveryRenewRequest, AppBffDeliveryRenewResult } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class DeliveryNotFoundError extends Error {
}
export declare class DeliveryNotRenewableError extends Error {
}
export declare class AppBffDeliveryRenewService {
    private readonly dataSource;
    private readonly logger;
    private static readonly QUEUE_HOST;
    private static readonly CLOSED_STATES;
    private static readonly RENEW_REQUESTED;
    constructor(dataSource: DataSource);
    renew(request: AppBffDeliveryRenewRequest): Promise<AppBffDeliveryRenewResult>;
    renewFromPlatform(idTransacao: number, notes: string): Promise<AppBffDeliveryRenewResult>;
    private execute;
    private queued;
    private lastQueued;
    private enqueue;
    private static expiresAt;
}
