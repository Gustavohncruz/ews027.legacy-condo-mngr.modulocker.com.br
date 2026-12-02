export declare enum CorreiosEventEnum {
    cd = 0,
    dc = 1,
    of = 2,
    ci = 3,
    ic = 4,
    lg = 5,
    re = 6,
    ar = 7,
    ed = 8,
    ec = 100,
    es = 101
}
export declare enum CorreiosEventNameEnum {
    cd = "Bloqueio de compartimentos danificados",
    dc = "Desbloqueio de compartimentos anteriormente bloqueados",
    of = "Encerramento de sess\u00E3o (logoff)",
    ci = "Indisponibilidade total de compartimentos para distribui\u00E7\u00E3o",
    ic = "Tamanho de compartimento selecionado indispon\u00EDvel",
    lg = "Login de usu\u00E1rio",
    re = "Retirada da encomenda",
    ar = "Altera\u00E7\u00E3o do rel\u00F3gio",
    ed = "Equipamento dispon\u00EDvel",
    ec = "Entregue pelo carteiro",
    es = "Entregue pelo S\u00EDndico"
}
export declare enum CorreiosEventProfileEnum {
    system = 0,
    correios = 1,
    resident = 2,
    manager = 3
}
export declare enum CorreiosEventProfileNameEnum {
    system = "Sistema",
    correios = "Correios",
    resident = "Cond\u00F4mino",
    manager = "S\u00EDndico"
}
