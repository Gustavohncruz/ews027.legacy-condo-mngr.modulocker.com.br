import { DataSource } from "typeorm";
import { AppBffUserRemoveFromMcmRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class UserRemoveRequestError extends Error {
}
export declare class AppBffUserRemoveService {
    private readonly dataSource;
    private readonly logger;
    private static readonly REMOVIDO;
    private static readonly ORIGEM_REMOCAO;
    private static readonly TASK_NOTIFY_USER;
    private static readonly TASK_PENDING;
    private static readonly TASK_NOTE;
    constructor(dataSource: DataSource);
    remove(request: AppBffUserRemoveFromMcmRequest): Promise<{
        alcancados: number;
    }>;
    private notifyModulocker;
}
