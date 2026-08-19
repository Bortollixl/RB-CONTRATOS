-- Migration: seed profiles for approval workflow example
BEGIN;

-- Josinei (solicitante) - pode criar contratos
INSERT INTO public.profiles (id, nome, email, perfil, ativo)
VALUES (
  '23fb713d-fc97-4f1f-bcf0-7994d0fd2e9f',
  'Josinei',
  'josinei.moraes@slb-resinagem.com.br',
  'solicitante',
  true
)
ON CONFLICT (id) DO UPDATE SET
  perfil = EXCLUDED.perfil,
  ativo = EXCLUDED.ativo,
  atualizado_em = now();

-- Fernanda (conferente) - pode validar/aprovar contratos
INSERT INTO public.profiles (id, nome, email, perfil, ativo)
VALUES (
  '7f332bb6-c46a-4cd8-a315-bdcdd8b230f8',
  'Fernanda',
  'fernanda.costa@resinasbrasil.com.br',
  'conferente',
  true
)
ON CONFLICT (id) DO UPDATE SET
  perfil = EXCLUDED.perfil,
  ativo = EXCLUDED.ativo,
  atualizado_em = now();

COMMIT;
