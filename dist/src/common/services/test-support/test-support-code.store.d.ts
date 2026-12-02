import { ConfigService } from "@nestjs/config";
import Redis from "ioredis";
import { DevActivationCodeResult } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/test-support.interface";
export declare const isTestSupportEnabled: (config: ConfigService) => boolean;
export declare class TestSupportCodeStore {
    private readonly redis;
    private readonly config;
    private static readonly TTL_SECONDS;
    constructor(redis: Redis, config: ConfigService);
    record(phone: string, code: string): Promise<void>;
    read(phone: string): Promise<DevActivationCodeResult | null>;
    private key;
}
