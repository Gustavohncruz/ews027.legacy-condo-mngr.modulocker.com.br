import { ClientProxy } from "@nestjs/microservices";
import { WriteActiveHashRequestInterface } from "./types/write-active-hash-request.interface";
import { WriteActiveHashResponse } from "./types/write-active-hash-response.interface";
export declare class BusWriteActiveHashService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeActiveHash(data: WriteActiveHashRequestInterface): Promise<WriteActiveHashResponse>;
}
