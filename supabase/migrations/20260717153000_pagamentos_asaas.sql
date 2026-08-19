-- ============================================================
-- 18. PAGAMENTOS DE ALUGUEL (integrao Asaas)
-- ============================================================

CREATE TYPE status_pagamento_enum AS ENUM (
  'PENDING',      -- aguardando pagamento
  'RECEIVED',     -- pago
  'OVERDUE',      -- vencido
  'CONFIRMED',     -- confirmado
  'CANCELLED',    -- cancelado
  'REFUNDED'      -- estornado
);

CREATE TABLE pagamentos (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id         UUID NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,
  asaas_payment_id   VARCHAR(100),             -- id da cobrana no Asaas
  asaas_customer_id  VARCHAR(100),            -- id do cliente no Asaas
  tipo_cobranca       VARCHAR(20) NOT NULL,    -- BOLETO / PIX
  valor               DECIMAL(12,2) NOT NULL,
  vencimento          DATE NOT NULL,
  descricao           TEXT,
  invoice_url         TEXT,                      -- link do boleto/fatura
  pix_payload         TEXT,                      -- QR Code PIX (copia e cola)
  status              status_pagamento_enum DEFAULT 'PENDING',
  data_pagamento     TIMESTAMPTZ,               -- quando foi pago
  criado_por          UUID REFERENCES auth.users(id),
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE pagamentos IS 'Cobranas de aluguel geradas via Asaas (boleto/PIX) para os locadores';

CREATE INDEX idx_pagamentos_contrato ON pagamentos(contrato_id);
CREATE INDEX idx_pagamentos_status    ON pagamentos(status);
CREATE INDEX idx_pagamentos_venc     ON pagamentos(vencimento);

CREATE OR REPLACE FUNCTION update_pagamentos_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pagamentos_updated_at
  BEFORE UPDATE ON pagamentos
  FOR EACH ROW EXECUTE FUNCTION update_pagamentos_updated_at();

-- View para listagem com dados do contrato/locador
CREATE OR REPLACE VIEW v_pagamentos AS
SELECT
  p.id,
  p.contrato_id,
  p.asaas_payment_id,
  p.asaas_customer_id,
  p.tipo_cobranca,
  p.valor,
  p.vencimento,
  p.descricao,
  p.invoice_url,
  p.pix_payload,
  p.status,
  p.data_pagamento,
  p.created_at,
  c.numero            AS contrato_numero,
  l.nome              AS locador_nome,
  l.cpf_cnpj          AS locador_cpf_cnpj,
  i.endereco          AS imovel_endereco,
  i.municipio         AS imovel_municipio,
  e.nome_curto        AS empresa_curto
FROM pagamentos p
JOIN contratos  c ON p.contrato_id = c.id
JOIN locadores  l ON c.locador_id   = l.id
JOIN imoveis    i ON c.imovel_id   = i.id
JOIN empresas   e ON c.empresa_id  = e.id;

-- RLS: autenticados leem e escrevem
ALTER TABLE pagamentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auth_read_pagamentos" ON pagamentos FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_write_pagamentos" ON pagamentos FOR ALL TO authenticated USING (true) WITH CHECK (true);
