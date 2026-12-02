import { NotifMcmService } from "src/common/services/delphi/notifMcm/notifMcm.service";
import { NotifMcmInsertDTO } from "./types/notifmcm.dto";
export declare class NotifMcmController {
    private readonly notifMcmService;
    constructor(notifMcmService: NotifMcmService);
    insertNotifMcm(dto: NotifMcmInsertDTO): Promise<any>;
}
