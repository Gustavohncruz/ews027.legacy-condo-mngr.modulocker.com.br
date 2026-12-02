/**
 * Catálogo de códigos de erro Twilio → descrição PT-BR leiga para o frontend.
 *   - Preenchido a partir da documentação oficial Twilio (https://www.twilio.com/docs/api/errors)
 *     e dos códigos comuns em integrações WhatsApp Business API via Twilio.
 *   - Códigos ausentes devem fazer fallback para o twilioErrorMessage original.
 *   - Códigos são sempre strings (preservar zeros à esquerda e consistência com envio do Twilio).
 */
export const WppErrorCatalog: Readonly<Record<string, string>> = {
    // ─── Erros gerais de envio ───
    '30001': 'Falha na fila de envio. Tente novamente em instantes.',
    '30002': 'Conta suspensa pelo provedor de mensagens.',
    '30003': 'Destinatário está fora de área ou com o aparelho desligado.',
    '30004': 'Destinatário bloqueou o recebimento desta mensagem.',
    '30005': 'Destinatário desconhecido ou número inexistente.',
    '30006': 'País do destinatário ainda não é suportado pelo WhatsApp.',
    '30007': 'Mensagem bloqueada por classificação de spam.',
    '30008': 'Falha desconhecida na entrega. Tente novamente.',
    '30009': 'Erro interno no provedor de mensagens.',
    '30010': 'Mensagem com preço acima do limite configurado.',
    '30034': 'Número remetente não aprovado para envio.',

    // ─── Erros de template/conteúdo WhatsApp Business ───
    '63001': 'Falha na autenticação com o WhatsApp Business.',
    '63003': 'Não foi possível localizar o canal de envio configurado.',
    '63005': 'Conteúdo bloqueado pelo WhatsApp.',
    '63007': 'Canal WhatsApp sem remetente configurado para este destinatário.',
    '63008': 'Canal WhatsApp com configuração inválida.',
    '63013': 'Mensagem bloqueada pelas políticas do WhatsApp Business.',
    '63014': 'Mensagem bloqueada: destinatário classificado como spam pelo WhatsApp.',
    '63015': 'WhatsApp Business não autorizado a enviar mensagens no momento.',
    '63016': 'Mensagem fora da janela de 24h: é necessário usar um template aprovado.',
    '63017': 'Template fornecido não foi aprovado pelo WhatsApp.',
    '63018': 'Limite diário de mensagens atingido.',
    '63019': 'Dispositivo do destinatário não pôde receber a mensagem.',
    '63021': 'Destinatário optou por não receber mensagens deste remetente.',
    '63022': 'Conteúdo com variáveis inválidas no template.',
    '63023': 'Template com parâmetros insuficientes.',
    '63024': 'Template com parâmetros em formato inválido.',
    '63025': 'Destinatário não tem WhatsApp instalado.',
    '63026': 'Número do destinatário não é um WhatsApp válido.',
    '63027': 'Número do destinatário é um grupo — não suportado.',
    '63028': 'Limite de mensagens de marketing atingido para este destinatário.',
    '63029': 'Destinatário bloqueou o número de envio.',
    '63031': 'Conteúdo ou template rejeitado pelo WhatsApp.',
    '63032': 'Falha temporária no WhatsApp — reenvio automático em andamento.',
    '63033': 'Número do destinatário está em uma lista de bloqueio.',
    '63038': 'Limite por usuário atingido para o canal WhatsApp.',
    '63051': 'Servidor WhatsApp temporariamente indisponível.',
    '63052': 'Limite de mensagens por conversa atingido.',
    '63053': 'Conteúdo com mídia maior que o permitido.',
    '63054': 'Mídia anexada em formato não suportado pelo WhatsApp.',

    // ─── Erros de autenticação/permissão ───
    '20003': 'Credenciais inválidas com o provedor de mensagens.',
    '20404': 'Recurso solicitado não foi encontrado no provedor.',
    '20429': 'Limite de requisições excedido. Aguarde e tente novamente.',

    // ─── Erros de número/formato ───
    '21211': 'Número do destinatário em formato inválido.',
    '21408': 'Remetente sem permissão para enviar para este país.',
    '21610': 'Destinatário removido da lista de contatos permitidos.',
    '21611': 'Limite de destinatários excedido nesta mensagem.',
    '21612': 'Número remetente não habilitado para envio internacional.',
    '21614': 'Número não é um celular válido para WhatsApp.',
};
