/**
 * O `PATCH /api_mobile/clientUserAddToMcm` do app, do lado da plataforma nova.
 *
 * O morador ja existe — tem conta, nome e chave de dados — e aponta a camera
 * para o QRCode de outro condominio. O que nasce aqui e o **vinculo** com aquele
 * condominio e os complementos vazios que a tela de endereco vai preencher; os
 * valores chegam no `PUT clientUserApp` seguinte.
 *
 * E o irmao do `AddUserToMCM` do Delphi, que tambem so cria o vinculo e deixa
 * endereco e complemento para o passo seguinte.
 *
 * Idempotente: apontar duas vezes para o mesmo QRCode nao duplica vinculo nem
 * complemento.
 */
export interface AppUserAddToCondoRequest {
    /** Somente digitos, com DDI. E por ele que o morador e encontrado. */
    phone: string;
    /** O condominio do modulocker que o QRCode identificou. */
    condoId: string;
}
