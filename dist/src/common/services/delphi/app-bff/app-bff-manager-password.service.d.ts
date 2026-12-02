import { DataSource } from "typeorm";
import { AppBffManagerLoginResult } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppBffManagerPasswordService {
    private readonly dataSource;
    private readonly logger;
    constructor(dataSource: DataSource);
    has(idUsuario: number): Promise<boolean>;
    save(idUsuario: number, password: string): Promise<boolean>;
    login(idUsuario: number, password: string): Promise<AppBffManagerLoginResult | undefined>;
}
