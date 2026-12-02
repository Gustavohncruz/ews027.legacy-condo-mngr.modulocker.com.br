export enum SystemRoles {
    MANAGE_MODULOCKER = 'MANAGE_MODULOCKER',
    READ_MODULOCKER = 'READ_MODULOCKER',
    TRANSACTIONS_ORGANIZER = 'TRANSACTIONS_ORGANIZER',
}

export const SystemRolesDescriptions: Record<SystemRoles, string> = {
    [SystemRoles.MANAGE_MODULOCKER]: 'Gerenciar modulockers',
    [SystemRoles.READ_MODULOCKER]: 'Consultar modulockers',
    [SystemRoles.TRANSACTIONS_ORGANIZER]: 'Organizar encomendas',
};
