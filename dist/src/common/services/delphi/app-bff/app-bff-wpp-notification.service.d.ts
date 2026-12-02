import { DataSource } from "typeorm";
export declare class AppBffWppNotificationService {
    private readonly dataSource;
    private readonly logger;
    constructor(dataSource: DataSource);
    save(idUsuario: number, notify: boolean): Promise<boolean>;
}
