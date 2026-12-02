import { SynchControllModel } from "../../entity/sync-control.entity";
export declare abstract class SynchControlCommander {
    abstract count(): number;
    abstract list(offset: number, limit: number): SynchControllModel[];
    abstract update(entity: SynchControllModel): SynchControllModel;
    abstract notify(entity: any, value: any): boolean;
    abstract updateModulocker(modulocker: any): any;
}
