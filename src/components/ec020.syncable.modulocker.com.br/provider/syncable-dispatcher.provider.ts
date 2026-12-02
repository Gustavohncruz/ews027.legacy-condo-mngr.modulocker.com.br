import { Injectable, Logger } from '@nestjs/common';
import { ISyncableProvider } from './syncable-provider.interface';
import { SyncableModel } from '../entity/syncable.entity';
import { ISyncableResult } from '../entity/syncable.interface';
import { SyncableProviderOptions } from '../decorator/syncable-provider.decorator';

@Injectable()
export class SyncableDispatcher {
    private static readonly providers = new Map<string, ISyncableProvider>();
    private static readonly providerOptions = new Map<string, SyncableProviderOptions>();
    private static readonly logger = new Logger(SyncableDispatcher.name);

    /**
     * Registra um provider com o nome especificado
     */
    static enroll(name: string, provider: ISyncableProvider, options?: SyncableProviderOptions): void {
        if (SyncableDispatcher.providers.has(name)) {
            SyncableDispatcher.logger.warn(
                `Provider '${name}' já registrado, substituindo...`,
            );
        }
        SyncableDispatcher.providers.set(name, provider);
        if (options) {
            SyncableDispatcher.providerOptions.set(name, options);
        }
    }

    /**
     * Retorna as options de um provider registrado
     */
    static getProviderOptions(name: string): SyncableProviderOptions | undefined {
        return SyncableDispatcher.providerOptions.get(name);
    }

    /**
     * Normaliza o retorno do provider para ISyncableResult
     */
    private normalizeResult(raw: boolean | ISyncableResult): ISyncableResult {
        if (typeof raw === 'boolean') {
            return { success: raw };
        }
        return raw;
    }

    /**
     * Executa o provider correspondente ao serviço da entidade
     */
    async execute(entity: SyncableModel): Promise<ISyncableResult> {
        SyncableDispatcher.logger.log(
            `[Dispatcher] Buscando provider para: ${entity.service}`,
        );
        SyncableDispatcher.logger.log(
            `[Dispatcher] Providers registrados: ${Array.from(SyncableDispatcher.providers.keys()).join(', ')}`,
        );

        const provider = SyncableDispatcher.providers.get(entity.service);

        if (!provider) {
            SyncableDispatcher.logger.warn(
                `[Dispatcher] Provider não encontrado: ${entity.service}`,
            );
            return { success: false, errorMessage: `Provider não encontrado: ${entity.service}` };
        }

        SyncableDispatcher.logger.log(
            `[Dispatcher] Executando provider: ${entity.service}`,
        );

        try {
            const raw = await provider.execute(entity);
            const result = this.normalizeResult(raw);
            SyncableDispatcher.logger.log(
                `[Dispatcher] Provider ${entity.service} retornou: ${result.success}`,
            );
            return result;
        } catch (error) {
            SyncableDispatcher.logger.error(
                `[Dispatcher] Erro ao executar provider ${entity.service}: ${error.message}`,
                error.stack,
            );
            throw error;
        }
    }

    /**
     * Executa o hook onExhausted do provider, se implementado
     */
    async executeOnExhausted(entity: SyncableModel): Promise<void> {
        const provider = SyncableDispatcher.providers.get(entity.service);
        if (provider?.onExhausted) {
            try {
                await provider.onExhausted(entity);
            } catch (error) {
                SyncableDispatcher.logger.error(
                    `[Dispatcher] Erro ao executar onExhausted para ${entity.service}: ${error.message}`,
                    error.stack,
                );
            }
        }
    }

    /**
     * Retorna os nomes dos providers registrados
     */
    static getRegisteredProviders(): string[] {
        return Array.from(SyncableDispatcher.providers.keys());
    }
}
