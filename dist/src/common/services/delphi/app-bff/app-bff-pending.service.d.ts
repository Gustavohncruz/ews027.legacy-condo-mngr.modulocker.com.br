import { DataSource } from "typeorm";
import { AppBffPendingAuthorization } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { BusFcmMessageService } from "src/components/ec016.message.bus.modulocker.com.br/fcm-message/fcm-message.service";
import { UserIdentityService } from "src/common/services/delphi/user/user-identity.service";
export declare class AppBffPendingService {
    private readonly dataSource;
    private readonly fcm;
    private readonly userIdentity;
    private static readonly APROVADO;
    private static readonly AGUARDANDO;
    private static readonly RECUSADO;
    private static readonly APP_AGUARDANDO;
    private static readonly APP_COM_TOKEN;
    private static readonly APP_SEM_TOKEN;
    private static readonly MIN_TOKEN_LENGTH;
    private static readonly TASK_NOTIFY_USER;
    private static readonly TASK_PENDING;
    private static readonly TASK_NOTE;
    private static readonly APLICACAO;
    private readonly logger;
    constructor(dataSource: DataSource, fcm: BusFcmMessageService, userIdentity: UserIdentityService);
    list(idSite: string): Promise<AppBffPendingAuthorization[]>;
    decide(items: {
        userId: string;
        mcmRef: string;
    }[], approved: boolean, decidedBy: number): Promise<number>;
    private approve;
    private refuse;
    private avisa;
    private notifyModulocker;
}
