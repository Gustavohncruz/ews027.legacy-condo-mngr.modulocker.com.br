import { ClientProxy } from "@nestjs/microservices";
import { MlswArgusFrameReadRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-argus.interface";
import { MlswArgusFrameReadResponse } from "./types/mlsw-argus-frame-response.interface";
export declare class BusMlswArgusFrameService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    readFrame(data: MlswArgusFrameReadRequestInterface): Promise<MlswArgusFrameReadResponse>;
}
