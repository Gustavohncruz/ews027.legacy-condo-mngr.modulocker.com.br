import { ClientProxy } from "@nestjs/microservices";
import { SSUserRequestInterface, SSUserUpdateRequestInterace } from "src/components/ec010.types.modulocker.com.br/self-storage/user/ss-user-request.interface";
import { SSUserInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/user/ss-user.interface";
import { RentedUserBoxesListInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/user/ss-user-rented-boxes.interface";
export declare class BusSelfStorageUserService {
    private readonly client;
    constructor(client: ClientProxy);
    checkUser(data: SSUserRequestInterface): Promise<SSUserInterface>;
    setUser(data: SSUserUpdateRequestInterace): Promise<SSUserInterface>;
    getUserRentedBoxes(data: SSUserRequestInterface): Promise<RentedUserBoxesListInterface>;
    recoveryPassword(data: SSUserRequestInterface): Promise<any>;
}
