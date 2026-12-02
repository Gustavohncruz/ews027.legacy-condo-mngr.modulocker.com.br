/**
 * Vocabulario canonico da trilha de atualizacao remota, unico para TODOS os
 * dispositivos (apk do evo, firmware do evo e apk do parque legado Delphi).
 *
 * CONGELADO por contrato: os devices espelham estes rotulos literalmente e o
 * ews023 persiste o valor recebido. Rotulo fora desta lista e' recusado.
 *
 * Semantica dos dois terminais — a distincao existe porque o device reinicia
 * entre eles e o veredito so' pode ser dado depois do boot:
 *   APPLIED  gravado com sucesso; o device vai reiniciar.
 *   SUCCESS  reiniciou, a versao instalada foi verificada e confere.
 */
export enum OtaStepName {
    /** Inicio do ciclo de atualizacao no device. */
    started = 'STARTED',
    /** Reinicio do ciclo (nova tentativa apos falha ou retomada pos-boot). */
    restarted = 'RESTARTED',

    downloadStart = 'DOWNLOAD_START',
    /** Progresso do download; percentual em `args.percent`. */
    downloadProgress = 'DOWNLOAD_PROGRESS',
    downloadError = 'DOWNLOAD_ERROR',
    downloadFinished = 'DOWNLOAD_FINISHED',

    checksumVerifiedOk = 'CHECKSUM_VERIFIED_OK',
    checksumError = 'CHECKSUM_ERROR',

    startInstall = 'START_INSTALL',
    /** Progresso da gravacao; percentual em `args.percent`. Distinto do download. */
    installProgress = 'INSTALL_PROGRESS',
    /** Checkpoint gravado em disco; o device vai reiniciar. */
    willReboot = 'WILL_REBOOT',

    /** Terminal parcial: gravado, aguardando confirmacao pos-boot. */
    applied = 'APPLIED',
    /** Terminal de sucesso: verificado apos o boot. */
    success = 'SUCCESS',
    /** Terminal de falha; causa em `args.reason`. */
    error = 'ERROR',
}
