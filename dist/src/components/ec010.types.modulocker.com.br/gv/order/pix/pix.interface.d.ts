export interface IPagBankPixResult {
    status: string;
    calendario: Calendario;
    location: string;
    txid: string;
    revisao: number;
    devedor: Devedor;
    loc: Loc;
    valor: Valor;
    chave: string;
    solicitacaoPagador: string;
    infoAdicionais: InfoAdicionai[];
    pixCopiaECola: string;
    urlImagemQrCode: string;
}
interface InfoAdicionai {
    nome: string;
    valor: string;
}
interface Valor {
    original: string;
}
interface Loc {
    id: number;
    location: string;
    tipoCob: string;
    criacao: string;
}
interface Devedor {
    cpf: string;
    nome: string;
}
interface Calendario {
    expiracao: number;
    criacao: string;
}
export interface PixOrderInterface {
    valor: string;
    expiracao: number;
    comentario: string;
    chave: string;
}
export interface PixEventInterface {
}
export {};
