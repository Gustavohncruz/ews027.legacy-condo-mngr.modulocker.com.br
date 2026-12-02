import { DataSource } from "typeorm";
import { AppComplementStandardResult } from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-complement/app-complement.interface";
export declare class ComplementStandardEmptyError extends Error {
}
export declare class AppBffComplementService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    readStandard(idMcm: number): Promise<AppComplementStandardResult>;
    private withoutBraces;
}
