interface ErrorTranslationResult {
    success: boolean;
    message: string;
    type: string;
    field?: string;
    value?: string;
    context?: string;
    originalCode?: string;
}
export declare class MssqlErrorTranslator {
    private static errorNumbers;
    static translate(error: any): ErrorTranslationResult;
    private static handleUniqueViolation;
    private static handleForeignKeyViolation;
    private static handleNotNullViolation;
    private static extractFieldFromMessage;
    private static extractValueFromMessage;
}
export {};
