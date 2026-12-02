import { AtrioActionResult } from "./atrio-action-result.enum";
import { AtrioActionsType } from "./atrio-actions.enum";

export interface ActionResponseInterface {
    id?: string;
    idx: number;
    action: AtrioActionsType  | string;
    result: AtrioActionResult | string;
    at: Date;
    data?: Object;
}