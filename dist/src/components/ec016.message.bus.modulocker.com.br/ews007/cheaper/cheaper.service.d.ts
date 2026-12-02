import { ClientProxy } from "@nestjs/microservices";
import { IGenerateCheaperCredential } from "src/components/ec010.types.modulocker.com.br/ews-007/cheaper/generate-cheaper.interface";
import { ICheaperCredentialResult } from "src/components/ec010.types.modulocker.com.br/ews-007/cheaper/cheaper-credential-result.interface";
export declare class BusCheaperService {
    private readonly client;
    constructor(client: ClientProxy);
    generate(data: IGenerateCheaperCredential): Promise<ICheaperCredentialResult>;
}
