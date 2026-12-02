import { ISessionSnapshot } from '../interfaces/session-snapshot.interface';
export declare class UserSessionContext {
    private static storage;
    static run<T>(session: ISessionSnapshot, fn: () => T): T;
    static get(): ISessionSnapshot | null;
    static has(): boolean;
}
