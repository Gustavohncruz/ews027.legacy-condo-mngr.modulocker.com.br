import { IAuthUser } from "src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface";
import { LegacyInspectionService } from "src/common/services/delphi/legacy-inspection/legacy-inspection.service";
import { LegacyInspectionOpenDto, LegacyInspectionOpenWhatsappDto } from "./types/legacy-inspection.dto";
export declare class LegacyInspectionController {
    private readonly inspection;
    constructor(inspection: LegacyInspectionService);
    private scopeOf;
    handleInspectionOpen(user: IAuthUser, body: LegacyInspectionOpenDto): Promise<import("src/common/services/delphi/legacy-inspection/legacy-inspection.service").LegacyInspectionTicket>;
    handleInspectionOpenWhatsapp(user: IAuthUser, body: LegacyInspectionOpenWhatsappDto): Promise<{
        serialNumber: string;
        expiresAt: string;
    }>;
    private guard;
}
