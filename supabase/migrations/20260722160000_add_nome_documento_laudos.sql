-- Adicionar nome do documento gerado aos laudos de vistoria
ALTER TABLE public.laudos_vistoria
  ADD COLUMN IF NOT EXISTS nome_documento TEXT;

COMMENT ON COLUMN public.laudos_vistoria.nome_documento IS 'Nome automático gerado no salvamento: LAUDO-LOCADOR-DATA-NUMERO';
