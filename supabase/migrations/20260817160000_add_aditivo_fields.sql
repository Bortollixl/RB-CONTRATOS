-- ============================================================
-- Aditivos: campos adicionais por tipo
-- ============================================================

-- Recibo de Quitação (pagamento extra)
ALTER TABLE aditivos
  ADD COLUMN IF NOT EXISTS valor_devido      DECIMAL(12,2),
  ADD COLUMN IF NOT EXISTS data_de           DATE,
  ADD COLUMN IF NOT EXISTS data_ate          DATE;

-- Alteração de Conta
ALTER TABLE aditivos
  ADD COLUMN IF NOT EXISTS titular_conta     VARCHAR(200),
  ADD COLUMN IF NOT EXISTS cpf_cnpj_titular  VARCHAR(18);

-- Alteração de Endereço
ALTER TABLE aditivos
  ADD COLUMN IF NOT EXISTS endereco_cep          VARCHAR(9),
  ADD COLUMN IF NOT EXISTS endereco_logradouro   VARCHAR(200),
  ADD COLUMN IF NOT EXISTS endereco_numero       VARCHAR(20),
  ADD COLUMN IF NOT EXISTS endereco_complemento  VARCHAR(100),
  ADD COLUMN IF NOT EXISTS endereco_bairro       VARCHAR(100),
  ADD COLUMN IF NOT EXISTS endereco_municipio    VARCHAR(100),
  ADD COLUMN IF NOT EXISTS endereco_estado       VARCHAR(2);

-- Alteração de CNPJ / Incorporação
ALTER TABLE aditivos
  ADD COLUMN IF NOT EXISTS cnpj_atual           VARCHAR(18),
  ADD COLUMN IF NOT EXISTS razao_social_atual   VARCHAR(200),
  ADD COLUMN IF NOT EXISTS razao_social_nova    VARCHAR(200),
  ADD COLUMN IF NOT EXISTS dados_incorporacao   TEXT;
