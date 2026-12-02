import { DataSource } from "typeorm";
import { AppBffRecipientSearchRequest, AppBffRecipientSearchResult } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppBffRecipientService {
    private readonly dataSource;
    private readonly logger;
    private static readonly DELIVERY_STATES;
    constructor(dataSource: DataSource);
    search(request: AppBffRecipientSearchRequest): Promise<AppBffRecipientSearchResult>;
    private count;
    private page;
    private candidates;
    private toRecipient;
    private readSitesOf;
    private readSiteModulockersOf;
    private readComplementsOf;
    private readComplements;
    private numericList;
    private inList;
}
