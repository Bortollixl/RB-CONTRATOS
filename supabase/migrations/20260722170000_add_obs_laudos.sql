-- Adicionar colunas de observacao para cada condicao do laudo de vistoria
ALTER TABLE public.laudos_vistoria
  ADD COLUMN IF NOT EXISTS obs_imovel_limpo TEXT,
  ADD COLUMN IF NOT EXISTS obs_pintura_nova TEXT,
  ADD COLUMN IF NOT EXISTS obs_fechaduras TEXT,
  ADD COLUMN IF NOT EXISTS obs_chaves TEXT,
  ADD COLUMN IF NOT EXISTS obs_vidros TEXT,
  ADD COLUMN IF NOT EXISTS obs_chuveiro TEXT,
  ADD COLUMN IF NOT EXISTS obs_lampadas TEXT,
  ADD COLUMN IF NOT EXISTS obs_tampas TEXT,
  ADD COLUMN IF NOT EXISTS obs_descarga TEXT,
  ADD COLUMN IF NOT EXISTS obs_torneiras TEXT,
  ADD COLUMN IF NOT EXISTS obs_boias TEXT,
  ADD COLUMN IF NOT EXISTS obs_loucas TEXT,
  ADD COLUMN IF NOT EXISTS obs_armarios TEXT,
  ADD COLUMN IF NOT EXISTS obs_piso TEXT,
  ADD COLUMN IF NOT EXISTS obs_rodape TEXT,
  ADD COLUMN IF NOT EXISTS obs_goteiras TEXT;

COMMENT ON COLUMN public.laudos_vistoria.obs_imovel_limpo IS 'Observacoes para Imovel Limpo';
COMMENT ON COLUMN public.laudos_vistoria.obs_pintura_nova IS 'Observacoes para Pintura Nova';
COMMENT ON COLUMN public.laudos_vistoria.obs_fechaduras IS 'Observacoes para Fechaduras';
COMMENT ON COLUMN public.laudos_vistoria.obs_chaves IS 'Observacoes para Chaves nas Portas';
COMMENT ON COLUMN public.laudos_vistoria.obs_vidros IS 'Observacoes para Vidros';
COMMENT ON COLUMN public.laudos_vistoria.obs_chuveiro IS 'Observacoes para Chuveiro Eletrico';
COMMENT ON COLUMN public.laudos_vistoria.obs_lampadas IS 'Observacoes para Lampadas';
COMMENT ON COLUMN public.laudos_vistoria.obs_tampas IS 'Observacoes para Tampas de Luz/Tomadas';
COMMENT ON COLUMN public.laudos_vistoria.obs_descarga IS 'Observacoes para Descarga';
COMMENT ON COLUMN public.laudos_vistoria.obs_torneiras IS 'Observacoes para Torneiras';
COMMENT ON COLUMN public.laudos_vistoria.obs_boias IS 'Observacoes para Boias da Caixa d Agua';
COMMENT ON COLUMN public.laudos_vistoria.obs_loucas IS 'Observacoes para Loucas Sanitarias';
COMMENT ON COLUMN public.laudos_vistoria.obs_armarios IS 'Observacoes para Armarios';
COMMENT ON COLUMN public.laudos_vistoria.obs_piso IS 'Observacoes para Piso';
COMMENT ON COLUMN public.laudos_vistoria.obs_rodape IS 'Observacoes para Rodape';
COMMENT ON COLUMN public.laudos_vistoria.obs_goteiras IS 'Observacoes para Goteiras';
