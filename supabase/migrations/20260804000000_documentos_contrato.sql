-- ============================================================
-- RB CONTRATOS — Gestão de Documentos Vinculados a Contratos
-- Reprojeto: cada contrato é o centro de um conjunto de documentos
-- relacionados, gerenciando o ciclo de vida da locação.
-- ============================================================

-- ============================================================
-- ENUMS — Tipo de documento
-- ============================================================
CREATE TYPE tipo_documento_enum AS ENUM (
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

-- ============================================================
-- ENUMS — Status do documento
-- ============================================================
CREATE TYPE status_documento_enum AS ENUM (
  'RASCUNHO',
  'GERADO',
  'CONVERTIDO',
  'PENDENTE_ASSINATURA',
  'ASSINADO',
  'CANCELADO',
  'REVISAO'
);

-- ============================================================
-- ENUMS — Eventos do histórico de documentos
-- ============================================================
CREATE TYPE evento_documento_enum AS ENUM (
  'criado',
  'docx_gerado',
  'pdf_gerado',
  'enviado_assinatura',
  'assinado',
  'versao_atualizada',
  'editado',
  'excluido',
  'cancelado',
  'reenviado'
);

-- ============================================================
-- TABELA: documentos_contrato (modelo genérico e escalável)
-- ============================================================
-- Todos os documentos vinculados a um contrato compartilham esta
-- única estrutura, diferenciando-se pelo tipo_documento e pelos
-- metadados específicos de cada tipo (armazenados em JSONB).
-- Novos tipos de documento podem ser adicionados sem alterar a
-- estrutura física da tabela.
-- ============================================================
CREATE TABLE documentos_contrato (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id      UUID NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,
  tipo_documento   tipo_documento_enum NOT NULL,
  titulo           VARCHAR(200) NOT NULL,
  numero           VARCHAR(50),                    -- ex: "1° Aditivo", "CT-2026-001"
  versao           INTEGER NOT NULL DEFAULT 1 CHECK (versao >= 1),
  status           status_documento_enum NOT NULL DEFAULT 'RASCUNHO',
  data_emissao     DATE,
  data_assinatura  DATE,

  -- Template DOCX utilizado para geração (FK para document_templates.id, que é TEXT)
  template_id      TEXT REFERENCES document_templates(id) ON DELETE SET NULL,

  -- Arquivos gerados (paths no storage)
  arquivo_docx     TEXT,
  arquivo_pdf      TEXT,
  hash             TEXT,                           -- checksum de integridade

  -- Metadados específicos do tipo (motivo, descrição, vigência,
  -- alterações realizadas, etc.). Estrutura flexível para escalar.
  metadata         JSONB DEFAULT '{}',

  observacoes      TEXT,
  criado_por       UUID REFERENCES auth.users(id),
  criado_em        TIMESTAMPTZ DEFAULT now(),
  atualizado_em    TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE documentos_contrato IS 'Documentos vinculados a contratos (principal, termos, laudos, aditivos, etc.) — modelo genérico e escalável';

CREATE INDEX idx_doc_contrato_id        ON documentos_contrato(contrato_id);
CREATE INDEX idx_doc_tipo               ON documentos_contrato(tipo_documento);
CREATE INDEX idx_doc_status             ON documentos_contrato(status);
CREATE INDEX idx_doc_template_id        ON documentos_contrato(template_id);
CREATE INDEX idx_doc_contrato_tipo      ON documentos_contrato(contrato_id, tipo_documento);
CREATE INDEX idx_doc_versao             ON documentos_contrato(contrato_id, tipo_documento, versao DESC);
CREATE INDEX idx_doc_numero_contrato    ON documentos_contrato(contrato_id, numero);

-- Trigger de updated_at
CREATE TRIGGER trg_documentos_contrato_updated_at
  BEFORE UPDATE ON documentos_contrato
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TABELA: historico_documentos (auditoria completa)
-- ============================================================
CREATE TABLE historico_documentos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  documento_id UUID NOT NULL REFERENCES documentos_contrato(id) ON DELETE CASCADE,
  evento      evento_documento_enum NOT NULL,
  descricao   TEXT,
  usuario_id  UUID REFERENCES auth.users(id),
  created_at  TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE historico_documentos IS 'Histórico de eventos de auditoria de cada documento de contrato';

CREATE INDEX idx_hist_doc_documento_id ON historico_documentos(documento_id);
CREATE INDEX idx_hist_doc_evento      ON historico_documentos(evento);
CREATE INDEX idx_hist_doc_created     ON historico_documentos(created_at);

-- ============================================================
-- ASSOCIAÇÃO: tipo_documento -> template padrão
-- ============================================================
-- O template padrão para cada tipo de documento. Um mesmo tipo pode
-- ter vários templates (o primeiro ativo é o padrão). A coluna
-- tipo_documento na tabela document_templates permite esta associação.
-- ============================================================
ALTER TABLE document_templates
  ADD COLUMN IF NOT EXISTS tipo_documento tipo_documento_enum;

CREATE INDEX IF NOT EXISTS idx_document_templates_tipo ON document_templates(tipo_documento);
CREATE INDEX IF NOT EXISTS idx_document_templates_ativo ON document_templates(is_active) WHERE is_active = true;

-- ============================================================
-- FUNÇÃO: próximo número de aditivo sequencial por contrato
-- ============================================================
-- Gera numeração automática: "1° Aditivo", "2° Aditivo", ...
CREATE OR REPLACE FUNCTION proximo_numero_aditivo(p_contrato_id UUID)
RETURNS TEXT AS $$
DECLARE
  ultimo INTEGER;
  novo    INTEGER;
BEGIN
  SELECT COALESCE(MAX(
    CASE
      WHEN numero ~ '^\d+° Aditivo$' THEN
        SUBSTRING(numero FROM '^\d+')::INTEGER
      ELSE 0
    END
  ), 0)
  INTO ultimo
  FROM documentos_contrato
  WHERE contrato_id = p_contrato_id
    AND tipo_documento IN ('ADITIVO_PRAZO','ADITIVO_VALOR','ADITIVO_REAJUSTE','ADITIVO_ALTERACAO');

  novo := ultimo + 1;
  RETURN novo || '° Aditivo';
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE documentos_contrato ENABLE ROW LEVEL SECURITY;
ALTER TABLE historico_documentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth_read_all_documents"
  ON documentos_contrato FOR SELECT TO authenticated USING (true);

CREATE POLICY "auth_read_all_history"
  ON historico_documentos FOR SELECT TO authenticated USING (true);

CREATE POLICY "auth_write_documents"
  ON documentos_contrato FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "auth_write_history"
  ON historico_documentos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- BUCKET DE STORAGE: documentos
-- ============================================================
-- Armazena os arquivos DOCX/PDF gerados para cada documento.
-- Criado via Supabase Dashboard ou:
--   supabase storage create 'documentos'
-- ============================================================
--
-- Nota: o histórico de eventos é registrado explicitamente pela
-- camada de aplicação (DocumentoService.registrarHistorico) para
-- garantir descrições consistentes e evitar duplicidade de entradas.
