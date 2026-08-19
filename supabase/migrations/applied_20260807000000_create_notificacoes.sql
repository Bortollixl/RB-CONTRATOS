-- Migration: create notificacoes table
-- Aplicar manualmente no Supabase Dashboard > SQL Editor

BEGIN;

-- 1. Enum para tipo de notificação
CREATE TYPE public.tipo_notificacao_enum AS ENUM (
  'novo_contrato',
  'enviado_conferencia',
  'contrato_aprovado',
  'contrato_reprovado',
  'aguardando_assinatura',
  'contrato_finalizado',
  'novo_documento',
  'documento_recusado',
  'documento_aprovado',
  'vencimento_proximo',
  'contrato_expirado',
  'comentario_adicionado',
  'sistema'
);

-- 2. Enum para prioridade
CREATE TYPE public.prioridade_notificacao_enum AS ENUM (
  'baixa',
  'media',
  'alta'
);

-- 3. Tabela de notificacoes
CREATE TABLE public.notificacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo public.tipo_notificacao_enum NOT NULL,
  titulo text NOT NULL,
  mensagem text NOT NULL,
  link text,
  lida boolean NOT NULL DEFAULT false,
  prioridade public.prioridade_notificacao_enum NOT NULL DEFAULT 'media',
  dados jsonb DEFAULT '{}'::jsonb,
  criado_em timestamptz NOT NULL DEFAULT now(),
  lida_em timestamptz
);

-- 4. Indices para performance
CREATE INDEX idx_notificacoes_user_id ON public.notificacoes(user_id);
CREATE INDEX idx_notificacoes_lida ON public.notificacoes(lida);
CREATE INDEX idx_notificacoes_criado_em ON public.notificacoes(criado_em DESC);
CREATE INDEX idx_notificacoes_user_tipo ON public.notificacoes(user_id, tipo);

-- 5. Habilitar RLS
ALTER TABLE public.notificacoes ENABLE ROW LEVEL SECURITY;

-- 6. Politica RLS: usuarios veem apenas suas proprias notificacoes
CREATE POLICY notificacoes_select_own ON public.notificacoes
  FOR SELECT USING (user_id = auth.uid());

-- 7. Politica RLS: usuarios podem inserir suas proprias notificacoes
-- (atraves de service_role / edge functions)
CREATE POLICY notificacoes_insert_service ON public.notificacoes
  FOR INSERT WITH CHECK (true);

-- 8. Politica RLS: usuarios podem atualizar apenas suas proprias notificacoes
CREATE POLICY notificacoes_update_own ON public.notificacoes
  FOR UPDATE USING (user_id = auth.uid());

-- 9. Politica RLS: usuarios podem deletar apenas suas proprias notificacoes
CREATE POLICY notificacoes_delete_own ON public.notificacoes
  FOR DELETE USING (user_id = auth.uid());

-- 10. Habilitar Realtime
ALTER publication supabase_realtime ADD TABLE public.notificacoes;

COMMIT;
