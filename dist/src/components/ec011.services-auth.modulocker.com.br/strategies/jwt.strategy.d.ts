import { IAuthUser } from './../interfaces/IAuthUser.interface';
import { Strategy } from 'passport-jwt';
import { MemStorageService } from 'src/common/providers/memStorage/mem-storage.service';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly redis;
    constructor(redis: MemStorageService);
    private makeRedisKey;
    private getUserEndpoints;
    validateUserAccess(user: IAuthUser, method: string, userEndpoints: any, targetPath: string): boolean;
    private updateSession;
    canActivate(request: Request, user: IAuthUser): Promise<boolean>;
    private extractUserInterface;
    validate(request: Request, payload: any): Promise<IAuthUser>;
}
export {};
