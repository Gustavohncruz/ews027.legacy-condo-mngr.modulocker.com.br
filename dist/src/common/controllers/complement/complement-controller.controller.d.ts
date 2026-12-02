import { ComplementService } from "src/common/services/delphi/complement/complement.service";
export declare class ComplementController {
    private readonly complementService;
    constructor(complementService: ComplementService);
    findByUuidTipoComplemento(uuidTipoComplemento: string): Promise<import("../../models/delphi/MlTipoComplemento/MlTipoComplemento.entity").MlTipoComplemento>;
    deleteTipoComplementoCondo(uuidTipoComplementoCondo: string): Promise<void>;
}
