-- Migration: remove LAUDO_SAIDA from tipo_documento_enum
-- Aplicar manualmente no Supabase Dashboard > SQL Editor

BEGIN;

-- 1. Garante que não existem documentos usando LAUDO_SAIDA
UPDATE public.documentos_contrato
SET tipo_documento = 'LAUDO_ENTRADA'
WHERE tipo_documento = 'LAUDO_SAIDA';

-- 2. Converte colunas que usam o enum para TEXT temporariamente
ALTER TABLE public.document_templates
  ALTER COLUMN tipo_documento TYPE TEXT
  USING tipo_documento::text;

ALTER TABLE public.documentos_contrato
  ALTER COLUMN tipo_documento TYPE TEXT
  USING tipo_documento::text;

-- 3. Remove o enum antigo
DROP TYPE public.tipo_documento_enum;

-- 4. Cria o novo enum sem LAUDO_SAIDA
CREATE TYPE public.tipo_documento_enum AS ENUM (
  'CONTRATO',
  'TERMO_RESPONSABILIDADE',
  'TERMO_ENCERRAMENTO',
  'LAUDO_ENTRADA',
  'ADITIVO_PRAZO',
  'ADITIVO_VALOR',
  'ADITIVO_REAJUSTE',
  'ADITIVO_ALTERACAO',
  'OUTROS'
);

-- 5. Aplica a conversão das colunas para o novo enum
ALTER TABLE public.document_templates
  ALTER COLUMN tipo_documento TYPE public.tipo_documento_enum
  USING tipo_documento::text::public.tipo_documento_enum;

ALTER TABLE public.documentos_contrato
  ALTER COLUMN tipo_documento TYPE public.tipo_documento_enum
  USING tipo_documento::text::public.tipo_documento_enum;

COMMIT;
