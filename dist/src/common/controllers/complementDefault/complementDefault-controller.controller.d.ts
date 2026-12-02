import { ComplementDefaultService } from "src/common/services/delphi/complementDefault/complementDefault.service";
import { ComplementDefaultInsertDTO } from "./types/complementDefault-insert.dto";
export declare class ComplementDefaultController {
    private readonly complementDefautService;
    constructor(complementDefautService: ComplementDefaultService);
    InsertComplementDefaultModulocker(dto: ComplementDefaultInsertDTO): Promise<any>;
    deleteComplementDefaultModulocker(uuidMcm: string): Promise<void>;
}
