-- Migration: create profiles table with roles
BEGIN;

-- 1. Enum para perfil/role
CREATE TYPE public.perfil_enum AS ENUM (
  'admin',
  'gestor',
  'conferente',
  'aprovador',
  'solicitante'
);

-- 2. Tabela de perfis
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text,
  email text,
  perfil public.perfil_enum NOT NULL DEFAULT 'solicitante',
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now()
);

-- 3. Indices
CREATE INDEX idx_profiles_perfil ON public.profiles(perfil);
CREATE INDEX idx_profiles_ativo ON public.profiles(ativo);

-- 4. Habilitar RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 5. Politicas RLS
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY profiles_select_admin ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY profiles_insert_service ON public.profiles
  FOR INSERT WITH CHECK (true);

-- 6. Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.atualizado_em = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_profiles_updated_at();

-- 7. Habilitar Realtime
ALTER publication supabase_realtime ADD TABLE public.profiles;

COMMIT;
