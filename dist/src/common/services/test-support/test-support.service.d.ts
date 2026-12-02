import { DataSource } from "typeorm";
import { Dev027DeliveryCreateRequest, Dev027DeliveryCreateResult, Dev027DeliveryPickupRequest, Dev027MakeManagerRequest, Dev027ModulockerRequest, Dev027ModulockerResult } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/test-support.interface";
export declare class TestSupportNotFoundError extends Error {
}
export declare class TestSupportBadRequestError extends Error {
}
export declare class TestSupportService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    modulocker(request: Dev027ModulockerRequest): Promise<Dev027ModulockerResult>;
    makeManager(request: Dev027MakeManagerRequest): Promise<void>;
    createDelivery(request: Dev027DeliveryCreateRequest): Promise<Dev027DeliveryCreateResult>;
    pickupDelivery(request: Dev027DeliveryPickupRequest): Promise<void>;
}
