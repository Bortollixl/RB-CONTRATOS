-- Migration: adiciona tipos de aditivo ao tipo_documento_enum
-- Aplicar manualmente no Supabase Dashboard > SQL Editor

BEGIN;

ALTER TYPE public.tipo_documento_enum ADD VALUE IF NOT EXISTS 'RECIBO_QUITACAO';
ALTER TYPE public.tipo_documento_enum ADD VALUE IF NOT EXISTS 'ALTERACAO_CONTA';
ALTER TYPE public.tipo_documento_enum ADD VALUE IF NOT EXISTS 'ALTERACAO_ENDERECO';
ALTER TYPE public.tipo_documento_enum ADD VALUE IF NOT EXISTS 'ALTERACAO_CNPJ_INCORPORACAO';

COMMIT;
