ALTER TABLE laudos_vistoria ADD COLUMN IF NOT EXISTS fotos_itens JSONB DEFAULT '{}'::jsonb;

COMMENT ON COLUMN laudos_vistoria.fotos_itens IS 'Fotos por item avaliado: {"imovel_limpo": ["url1", "url2"], "pintura_nova": ["url3"]}';
