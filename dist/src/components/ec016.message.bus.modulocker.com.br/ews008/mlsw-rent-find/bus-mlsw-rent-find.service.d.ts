import { ClientProxy } from "@nestjs/microservices";
import { MlswRentFindRequestInterface, MlswRentFindResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-rent-find.interface";
export declare class BusMlswRentFindService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    findRents(data: MlswRentFindRequestInterface): Promise<MlswRentFindResultInterface>;
}
