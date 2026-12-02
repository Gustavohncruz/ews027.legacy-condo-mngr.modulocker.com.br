export interface MlOwnerInterface {
    idOwner: number;
    razaoSocial: string;
    cnpj: string;
    idEndereco: number;   
}

export interface MlEnderecoInterface {
    idEndereco: number;
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cep: string;
    cidade: MlCidadeInterface;
}

export interface MlCidadeInterface {
    idCidade: number;
    dsCidade: string;
    codCidade: string;
    uf: MlUfInterface
}

export interface MlUfInterface {
    idUf: number;
    uf: string;
    dsUf: string;
}