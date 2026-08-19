-- ============================================================
-- 18. MUNICÍPIOS COMPARTILHADOS (catálogo colaborativo)
-- ============================================================
-- Catálogo de municípios cadastrados pelos usuários. Qualquer
-- usuário autenticado pode reutilizar um município já existente
-- (compartilhamento/herança de dados por município). O criador
-- fica registrado para auditoria e para permitir auto-gerenciamento.

CREATE TABLE municipios (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        VARCHAR(150) NOT NULL,
  uf          VARCHAR(2)  NOT NULL,
  criado_por  UUID REFERENCES auth.users(id),
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(nome, uf)
);

CREATE INDEX idx_municipios_nome ON municipios (nome);
CREATE INDEX idx_municipios_uf   ON municipios (uf);

-- Todos os autenticados podem ler o catálogo compartilhado
ALTER TABLE municipios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "municipios_read_all" ON municipios
  FOR SELECT TO authenticated USING (true);

-- Um usuário só insere/atualiza/exclui os municípios que criou
CREATE POLICY "municipios_write_owner" ON municipios
  FOR ALL TO authenticated
  USING (criado_por = auth.uid())
  WITH CHECK (criado_por = auth.uid());

-- Função que garante/retorna um município do catálogo compartilhado.
-- Se já existir (nome+uf) devolve o registro; caso contrário cria
-- vinculado ao usuário informado. Usada no cadastro de contratos para
-- "herdar" municípios cadastrados por outros usuários.
CREATE OR REPLACE FUNCTION garantir_municipio(
  p_nome     VARCHAR,
  p_uf       VARCHAR,
  p_usuario  UUID
)
RETURNS UUID AS $$
DECLARE
  v_id UUID;
BEGIN
  p_nome := TRIM(p_nome);
  p_uf   := UPPER(TRIM(p_uf));

  SELECT id INTO v_id FROM municipios WHERE nome = p_nome AND uf = p_uf;
  IF v_id IS NULL THEN
    INSERT INTO municipios (nome, uf, criado_por)
    VALUES (p_nome, p_uf, p_usuario)
    ON CONFLICT (nome, uf) DO
      UPDATE SET nome = EXCLUDED.nome
    RETURNING id INTO v_id;
  END IF;
  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
