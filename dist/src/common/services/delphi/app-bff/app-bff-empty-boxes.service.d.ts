import { DataSource } from "typeorm";
import { AppBffEmptyBox } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppBffEmptyBoxesService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    read(siteId: string): Promise<AppBffEmptyBox[]>;
}
