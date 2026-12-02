//---------------------------------------------------------------------------------------------------------------------------------------
//                                 Estruturas de dados enviadas pelo hardware
//---------------------------------------------------------------------------------------------------------------------------------------

import { ModulockerEventTypeEnum } from "./ml-event-type.enum";

export interface ModulockerCondoEventInterface {
    idx: number;
    type: ModulockerEventTypeEnum | string;
    at: Date;
    user?: string;
    phone?: string;
    bridge?: number;
    driver?: number;
    box?: number;
}