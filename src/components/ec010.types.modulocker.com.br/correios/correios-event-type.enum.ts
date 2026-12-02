export enum CorreiosEventEnum {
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
    es = 101,
}

export enum CorreiosEventNameEnum {
    cd = 'Bloqueio de compartimentos danificados',
    dc = 'Desbloqueio de compartimentos anteriormente bloqueados',
    of = 'Encerramento de sessão (logoff)',
    ci = 'Indisponibilidade total de compartimentos para distribuição',
    ic = 'Tamanho de compartimento selecionado indisponível',
    lg = 'Login de usuário',
    re = 'Retirada da encomenda',
    ar = 'Alteração do relógio',
    ed = 'Equipamento disponível',
    ec = 'Entregue pelo carteiro',
    es = 'Entregue pelo Síndico',
}

export enum CorreiosEventProfileEnum{
    system = 0,
    correios = 1,
    resident = 2,
    manager = 3
}

export enum CorreiosEventProfileNameEnum{
    system = 'Sistema',
    correios = 'Correios',
    resident = 'Condômino',
    manager = 'Síndico',
}