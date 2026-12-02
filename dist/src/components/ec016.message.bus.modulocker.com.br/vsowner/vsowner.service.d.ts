import { ClientProxy } from "@nestjs/microservices";
import { IVsOwnerCreate, IVsOwnerUpdate } from "src/components/ec010.types.modulocker.com.br/vsowner/vsowner.interface";
import { FilterDTO } from "src/components/ec004.filter.modulocker.com.br/filter.dto";
export declare class BusVsOwer {
    private readonly client;
    constructor(client: ClientProxy);
    create(info: IVsOwnerCreate): Promise<any>;
    update(info: IVsOwnerUpdate): Promise<any>;
    list(filter: FilterDTO): Promise<any[]>;
}
