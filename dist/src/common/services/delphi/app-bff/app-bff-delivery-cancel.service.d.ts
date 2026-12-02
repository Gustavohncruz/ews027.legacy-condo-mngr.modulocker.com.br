import { DataSource } from "typeorm";
import { AppBffCancelDeliveryRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { BusLegacyPurgeBoxService } from "src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-purge-box/legacy-purge-box.service";
import { BusFcmMessageService } from "src/components/ec016.message.bus.modulocker.com.br/fcm-message/fcm-message.service";
import { BusWppMessageService } from "src/components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service";
export declare class CancelNotAllowedError extends Error {
}
export declare class BoxNotReleasedError extends Error {
}
export declare class AppBffDeliveryCancelService {
    private readonly dataSource;
    private readonly purgeBox;
    private readonly fcm;
    private readonly wpp;
    private readonly logger;
    private static readonly OPERACAO_CANCELADA_BACKOFFICE;
    private static readonly OPERACAO_ABORTADA;
    private static readonly RETIRADA;
    private static readonly OBSERVACAO;
    private static readonly OBSERVACAO_CANCELADA_BACKOFFICE;
    private static readonly PENDENTES;
    private static readonly APLICACAO;
    constructor(dataSource: DataSource, purgeBox: BusLegacyPurgeBoxService, fcm: BusFcmMessageService, wpp: BusWppMessageService);
    cancel(request: AppBffCancelDeliveryRequest): Promise<void>;
    cancelFromPlatform(idTransacao: number, operador: string): Promise<void>;
    private execute;
    private targetByDelivery;
    private target;
    private static readonly COLUNAS;
    private static readonly JUNCOES_DO_AVISO;
    private static toAlvo;
    private avisa;
    private avisaPorWhatsApp;
    private static agora;
    private settle;
}
