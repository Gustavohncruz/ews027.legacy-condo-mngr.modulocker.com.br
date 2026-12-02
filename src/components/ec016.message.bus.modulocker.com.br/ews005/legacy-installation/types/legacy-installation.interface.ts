/**
 * Instalação do parque LEGADO (Modulocker Condo Delphi): ews034 -> ews005.
 *
 * O ews005 é o dono do `connIgnore` de `tbl_300_ml_legacy`, a flag que a tela de
 * modulockers legados chama de "Ativar/Desativar Instalação" e que o monitor de
 * conexão do ews026 usa para saber quem sondar. Quando o condomínio é
 * habilitado ou desabilitado no ews034, os modulockers dele acompanham.
 *
 * A resposta devolve **apenas os seriais que de fato mudaram**. É por isso que
 * quem chama consegue desfazer depois sem ressuscitar instalação que já estava
 * desativada por outro motivo antes do condomínio ser desabilitado.
 */
export interface LegacyInstallationRequestInterface {
    /** Seriais como estão em `tbl_300_ml_legacy` */
    serialNumbers: string[];
    /** `true` ativa a instalação (`connIgnore = false`); `false` desativa */
    active: boolean;
}

export interface LegacyInstallationResponseInterface {
    ok: boolean;
    /** Seriais cuja instalação mudou de estado nesta chamada */
    changed: string[];
    message?: string;
}
