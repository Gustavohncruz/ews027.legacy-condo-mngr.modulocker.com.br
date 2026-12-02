import { DataSource } from "typeorm";
import { AppBffResolveDeliveryRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { BusLegacyDoorResolveService } from "src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-door-resolve/legacy-door-resolve.service";
export declare class DoorResolveNotAllowedError extends Error {
}
export declare class DoorNotResolvedError extends Error {
}
export declare class AppBffDoorResolveService {
    private readonly dataSource;
    private readonly porta;
    private readonly logger;
    private static readonly CONCLUINDO;
    private static readonly CANCELANDO;
    private static readonly FECHADOS;
    private static readonly COMANDO_CONCLUIR;
    private static readonly COMANDO_CANCELAR;
    constructor(dataSource: DataSource, porta: BusLegacyDoorResolveService);
    resolve(request: AppBffResolveDeliveryRequest): Promise<void>;
    private deliveryOf;
    private settle;
}
