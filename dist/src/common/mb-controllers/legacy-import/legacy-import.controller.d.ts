import { LegacyImportReaderService } from "src/common/services/legacy-import/legacy-import-reader.service";
import { LegacyAppOnlyService } from "src/common/services/legacy-import/legacy-app-only.service";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { LegacyCondoListRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-list-item.interface";
import { LegacyCondoSnapshotInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-snapshot.interface";
import { LegacyDeliveryPageInterface, LegacyDeliveryPageRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-delivery-page.interface";
import { LegacySetAppOnlyRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-app-only.interface";
import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
export declare class BusLegacyImportController {
    private readonly readerService;
    private readonly appOnlyService;
    private readonly logger;
    constructor(readerService: LegacyImportReaderService, appOnlyService: LegacyAppOnlyService);
    handleList(data: LegacyCondoListRequestInterface): Promise<QueryFormaterInterface>;
    handleSnapshot(data: {
        uuidInstall: string;
    }): Promise<LegacyCondoSnapshotInterface>;
    handleDeliveries(data: LegacyDeliveryPageRequestInterface): Promise<LegacyDeliveryPageInterface>;
    handleSetAppOnly(data: LegacySetAppOnlyRequestInterface): Promise<MessageBusResponse>;
}
