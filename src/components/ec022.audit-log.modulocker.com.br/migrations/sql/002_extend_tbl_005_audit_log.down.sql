-- ec022 audit-log :: reversão NÃO-DESTRUTIVA de 002_extend_tbl_005_audit_log
-- Política: migrations não podem destruir dados. Esta reversão é no-op intencional.
--
-- O que NÃO é revertido:
--   - colunas "description", "httpMethod", "httpPath", "requestBody", "responseStatus"
--     permanecem na tabela (drop apagaria dados auditados);
--   - valores 'ACTION' e 'READ' permanecem no tipo enum
--     (PostgreSQL não permite remover valores de ENUM de forma trivial,
--     e dados existentes referenciariam valores removidos).
--
-- Se for absolutamente necessário reverter o schema, faça em janela controlada
-- com backup explícito e migration manual.

SELECT 1;
