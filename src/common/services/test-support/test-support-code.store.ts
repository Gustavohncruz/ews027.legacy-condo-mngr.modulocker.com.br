import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRedis } from "@nestjs-modules/ioredis";
import Redis from "ioredis";
import { DevActivationCodeResult } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/test-support.interface";

/** Ligado so' nos values de dev do chart. */
export const isTestSupportEnabled = (config: ConfigService): boolean =>
    config.get<string>('TEST_SUPPORT_ENABLED') === 'true';

/**
 * O codigo de SMS em claro, guardado para a suite que joga o papel do app.
 *
 * O `MLUSUARIO.ADDTOKEN` so' guarda o hash, e o morador recebe o codigo pelo
 * SMS. Em dev a suite nao tem o aparelho, e le o codigo daqui pelo ews044.
 * Fora do dev nada e gravado.
 */
@Injectable()
export class TestSupportCodeStore {

    private static readonly TTL_SECONDS = 15 * 60;

    constructor(
        @InjectRedis()
        private readonly redis: Redis,
        private readonly config: ConfigService,
    ) {}

    async record(phone: string, code: string): Promise<void> {

        if (!isTestSupportEnabled(this.config)) return;

        const value: DevActivationCodeResult = { code, issuedAt: new Date().toISOString() };

        await this.redis.set(this.key(phone), JSON.stringify(value), 'EX', TestSupportCodeStore.TTL_SECONDS);
    }

    async read(phone: string): Promise<DevActivationCodeResult | null> {

        const value = await this.redis.get(this.key(phone));

        return value ? JSON.parse(value) : null;
    }

    private key(phone: string): string {
        return `ews027:dev:activation-code:${(phone ?? '').replace(/\D/g, '')}`;
    }
}
