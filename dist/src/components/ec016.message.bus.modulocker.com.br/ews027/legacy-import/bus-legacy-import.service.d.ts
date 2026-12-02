import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { LegacyCondoListRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-list-item.interface";
import { LegacyCondoSnapshotInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-snapshot.interface";
import { LegacyDeliveryPageInterface, LegacyDeliveryPageRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-delivery-page.interface";
import { LegacySetAppOnlyRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-app-only.interface";
export declare class BusLegacyImportService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    listCondos(request: LegacyCondoListRequestInterface): Promise<QueryFormaterInterface>;
    getCondoSnapshot(uuidInstall: string): Promise<LegacyCondoSnapshotInterface>;
    getDeliveries(request: LegacyDeliveryPageRequestInterface): Promise<LegacyDeliveryPageInterface>;
    setAppOnly(request: LegacySetAppOnlyRequestInterface): Promise<MessageBusResponse>;
}
