import { AsyncLocalStorage } from 'async_hooks';
import { ISessionSnapshot } from '../interfaces/session-snapshot.interface';

export class UserSessionContext {

    private static storage = new AsyncLocalStorage<ISessionSnapshot>();

    static run<T>(session: ISessionSnapshot, fn: () => T): T {
        return this.storage.run(session, fn);
    }

    static get(): ISessionSnapshot | null {
        return this.storage.getStore() ?? null;
    }

    static has(): boolean {
        return this.storage.getStore() !== undefined;
    }
}
