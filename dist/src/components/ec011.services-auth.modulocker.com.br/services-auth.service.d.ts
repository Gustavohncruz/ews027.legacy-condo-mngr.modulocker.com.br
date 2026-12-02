import { JwtService } from '@nestjs/jwt';
import { MemStorageService } from 'src/common/providers/memStorage/mem-storage.service';
export declare class ModulockerAuthService {
    private readonly redis;
    private readonly jwtService;
    private readonly redisKey;
    constructor(redis: MemStorageService, jwtService: JwtService);
    private makeRedisKey;
    private signToken;
    private create_jwt_expire_at;
    private extractCredential;
    isUserLogged(userId: string): Promise<boolean>;
    private getPages;
    private getEndpoints;
}
