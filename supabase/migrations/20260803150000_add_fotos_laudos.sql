-- Fotos e vídeos anexados ao laudo de vistoria
ALTER TABLE public.laudos_vistoria
  ADD COLUMN IF NOT EXISTS fotos TEXT[];

COMMENT ON COLUMN public.laudos_vistoria.fotos IS 'Lista de URLs públicas de fotos e vídeos anexados ao laudo de vistoria';
