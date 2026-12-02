import { AsyncLocalStorage } from "async_hooks";

/** Um aviso que a operação deixou em `MLTASKTRAY`. */
export interface TrackedDispatch {
    idTaskTray: number;
    /** `TPTASK`: 1 usuários, 2 configuração. */
    task: number;
    idUsuario?: number;
    idMcm?: number;
}

/**
 * Os avisos à fila do Delphi gravados durante uma requisição da gestão do
 * condomínio, para que ela acompanhe até o modulocker confirmar.
 *
 * Quem grava o aviso só registra aqui; fora de uma requisição acompanhada (o
 * app, a fila, os testes) não há registro, e `record` não faz nada. É por isso
 * que os serviços do app-bff, compartilhados com o app, também podem chamar.
 */
export class ModulockerDispatchTracker {

    private static readonly storage = new AsyncLocalStorage<TrackedDispatch[]>();

    static run<T>(dispatches: TrackedDispatch[], operation: () => T): T {

        return this.storage.run(dispatches, operation);
    }

    static record(dispatch: TrackedDispatch): void {

        if (!Number.isInteger(dispatch.idTaskTray) || dispatch.idTaskTray <= 0) return;

        this.storage.getStore()?.push(dispatch);
    }
}
