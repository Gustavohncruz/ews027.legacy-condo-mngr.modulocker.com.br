import { DataSource } from "typeorm";
import { AppBffPendingQuantity } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppBffPendingQuantityService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    read(idUsuario: number): Promise<AppBffPendingQuantity[]>;
}
