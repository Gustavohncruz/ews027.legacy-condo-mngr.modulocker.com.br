import { DataSource } from "typeorm";
export declare class UserBlockAdminError extends Error {
}
export declare class AppBffUserBlockService {
    private readonly dataSource;
    private static readonly APP_BLOQUEADO;
    private static readonly VINCULO_SUSPENSO;
    private static readonly VINCULO_ATIVO;
    private static readonly VINCULO_REMOVIDO;
    private static readonly ORIGEM_SINDICO;
    private static readonly TASK_NOTIFY_USER;
    private static readonly TASK_PENDING;
    private readonly logger;
    constructor(dataSource: DataSource);
    save(idUsuario: number, blocked: boolean, decidedBy?: string, adminVerified?: boolean): Promise<boolean>;
    private block;
    private unblock;
    private assertAdmin;
    isActiveManager(sindico: number): Promise<boolean>;
    private notifyModulocker;
}
