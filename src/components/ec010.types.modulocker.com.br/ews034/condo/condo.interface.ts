export interface CondoModulockerInterface {
    id: string;
    serialNumber: string;
    description: string;
}

export interface CondoInterface {
    id: string;
    name: string;
    cnpj: string;
    description: string;
    rua: string;
    numero: string;
    bairro: string;
    cidade: string;
    uf: string;
    cep: string;
    pais: string;
    validityMinutes: number;
    useDeliveryPsw: boolean;
    version: string;
    modulockers: CondoModulockerInterface[];
}