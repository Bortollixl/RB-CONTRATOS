-- ============================================================
-- Update v_contratos_completo view to include locador/empresa
-- address fields needed by the termo de responsabilidade template.
--
-- NOTE: CREATE OR REPLACE VIEW cannot rename existing columns, so we
-- drop and recreate the view (and its dependent view) instead.
-- ============================================================

DROP VIEW IF EXISTS v_contratos_vencendo;
DROP VIEW IF EXISTS v_contratos_completo;

CREATE OR REPLACE VIEW v_contratos_completo AS
SELECT
  c.id,
  c.numero,
  c.tipo_contrato,
  c.numero_contrato,
  c.status,
  c.data_inicio,
  c.data_termino,
  c.periodo_meses,
  c.valor_aluguel,
  c.dia_vencimento,
  c.banco,
  c.agencia,
  c.numero_conta,
  c.tipo_conta,
  c.created_at,
  -- Locador (full address)
  l.nome              AS locador_nome,
  l.cpf_cnpj          AS locador_cpf_cnpj,
  l.tipo_vinculo      AS locador_tipo,
  l.email             AS locador_email,
  l.telefone          AS locador_telefone,
  l.endereco          AS locador_endereco,
  l.numero            AS locador_numero,
  l.cep               AS locador_cep,
  l.municipio         AS locador_municipio,
  l.estado            AS locador_estado,
  -- Imovel
  i.endereco          AS imovel_endereco,
  i.numero            AS imovel_numero,
  i.municipio         AS imovel_municipio,
  i.estado            AS imovel_estado,
  i.cep               AS imovel_cep,
  -- Empresa (full address)
  e.nome              AS empresa_nome,
  e.nome_curto        AS empresa_curto,
  e.cnpj              AS empresa_cnpj,
  e.endereco          AS empresa_endereco,
  e.numero            AS empresa_numero,
  e.cep               AS empresa_cep,
  e.municipio         AS empresa_municipio,
  e.estado            AS empresa_estado,
  -- Fazenda
  f.nome              AS fazenda_nome,
  f.centro_custo,
  f.filial,
  -- Dias para vencimento
  (c.data_termino - CURRENT_DATE) AS dias_para_vencimento
FROM contratos c
JOIN locadores  l ON c.locador_id  = l.id
JOIN imoveis    i ON c.imovel_id   = i.id
JOIN empresas   e ON c.empresa_id  = e.id
LEFT JOIN fazendas f ON c.fazenda_id = f.id;

COMMENT ON VIEW v_contratos_completo IS 'Visão consolidada dos contratos com dados de todas as partes (atualizada com endereços completos de locador e empresa)';

-- Recriar a view dependente
CREATE OR REPLACE VIEW v_contratos_vencendo AS
SELECT
  numero,
  locador_nome,
  imovel_endereco,
  imovel_municipio,
  empresa_nome,
  valor_aluguel,
  data_termino,
  dias_para_vencimento,
  status
FROM v_contratos_completo
WHERE
  status IN ('ativo', 'pendente_renovacao')
  AND data_termino BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '60 days'
ORDER BY data_termino;
