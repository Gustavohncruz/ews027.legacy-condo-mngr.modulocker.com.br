// Interfaces para tipagem
interface ErrorTranslationResult {
  success: boolean;
  message: string;
  type: string;
  field?: string;
  value?: string;
  context?: string;
  originalCode?: string;
}

export class MssqlErrorTranslator {
  private static errorNumbers: Record<number, string> = {
    2627: 'UNIQUE_VIOLATION',        // Violação de índice único
    547: 'FOREIGN_KEY_VIOLATION',    // Violação de restrição de integridade
    515: 'NOT_NULL_VIOLATION',       // Tentativa de inserir NULL em campo NOT NULL
    2601: 'DUPLICATE_INDEX',         // Índice duplicado
    208: 'INVALID_OBJECT',           // Objeto inválido (ex: tabela inexistente)
    18456: 'LOGIN_FAILED',           // Falha de login
    4060: 'INVALID_DATABASE',        // Banco de dados inválido
    1205: 'DEADLOCK',                // Deadlock detectado
    229: 'PERMISSION_DENIED'        // Permissão negada
  };

  static translate(error: any): ErrorTranslationResult {
    if (!error?.number) {
      return {
        success: false,
        message: 'Erro interno do sistema. Tente novamente.',
        type: 'UNKNOWN_ERROR'
      };
    }

    const errorType = this.errorNumbers[error.number];

    switch (errorType) {
      case 'UNIQUE_VIOLATION':
      case 'DUPLICATE_INDEX':
        return this.handleUniqueViolation(error);

      case 'FOREIGN_KEY_VIOLATION':
        return this.handleForeignKeyViolation(error);

      case 'NOT_NULL_VIOLATION':
        return this.handleNotNullViolation(error);

      case 'INVALID_OBJECT':
        return {
          success: false,
          message: 'Recurso de banco de dados inexistente. Verifique se a tabela ou procedimento existe.',
          type: 'INVALID_OBJECT',
          originalCode: error.number.toString()
        };

      case 'LOGIN_FAILED':
        return {
          success: false,
          message: 'Falha na autenticação com o banco de dados.',
          type: 'AUTH_ERROR'
        };

      case 'INVALID_DATABASE':
        return {
          success: false,
          message: 'Banco de dados não encontrado.',
          type: 'DB_NOT_FOUND'
        };

      case 'DEADLOCK':
        return {
          success: false,
          message: 'Conflito de acesso ao banco de dados. Tente novamente.',
          type: 'DEADLOCK'
        };

      case 'PERMISSION_DENIED':
        return {
          success: false,
          message: 'Permissão negada para executar esta operação.',
          type: 'PERMISSION_DENIED'
        };

      default:
        return {
          success: false,
          message: 'Erro interno do sistema. Tente novamente.',
          type: 'UNKNOWN_ERROR',
          originalCode: error.number.toString()
        };
    }
  }

  private static handleUniqueViolation(error: any): ErrorTranslationResult {
    const field = this.extractFieldFromMessage(error.message);
    const value = this.extractValueFromMessage(error.message);

    const message = field
      ? `Valor duplicado detectado no campo ${field}. Já existe um registro com o mesmo valor.`
      : 'Valor duplicado detectado. Já existe um registro com o mesmo valor.';

    return {
      success: false,
      message,
      type: 'DUPLICATE_ENTRY',
      field,
      value
    };
  }

  private static handleForeignKeyViolation(error: any): ErrorTranslationResult {
    const field = this.extractFieldFromMessage(error.message);
    return {
      success: false,
      message: 'Referência inexistente ou tentativa de deletar item referenciado por outro registro.',
      type: 'REFERENCE_ERROR',
      field
    };
  }

  private static handleNotNullViolation(error: any): ErrorTranslationResult {
    const field = this.extractFieldFromMessage(error.message);
    const message = field
      ? `Campo obrigatório ${field} não foi preenchido.`
      : 'Campo obrigatório não foi preenchido.';

    return {
      success: false,
      message,
      type: 'REQUIRED_FIELD',
      field
    };
  }

  private static extractFieldFromMessage(message?: string): string | undefined {
    if (!message) return;

    const match = message.match(/column '([^']+)'/i) || message.match(/'([^']+)' cannot be null/i);
    return match ? match[1] : undefined;
  }

  private static extractValueFromMessage(message?: string): string | undefined {
    if (!message) return;

    const match = message.match(/\(([^)]+)\)=\(([^)]+)\)/);
    return match ? match[2] : undefined;
  }
}
