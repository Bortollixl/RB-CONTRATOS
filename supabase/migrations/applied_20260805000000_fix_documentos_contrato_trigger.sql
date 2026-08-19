-- Fix trigger: documentos_contrato uses atualizado_em, not updated_at

CREATE OR REPLACE FUNCTION update_documentos_contrato_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.atualizado_em = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_documentos_contrato_updated_at ON documentos_contrato;

CREATE TRIGGER trg_documentos_contrato_updated_at
  BEFORE UPDATE ON documentos_contrato
  FOR EACH ROW EXECUTE FUNCTION update_documentos_contrato_updated_at();
