-- Contabiliza contratos em 'pendente_revisao' como vigentes nos cards do dashboard.
-- (os contratos criados no frontend usam esse status antes de virarem 'ativo')

CREATE OR REPLACE FUNCTION resumo_financeiro()
RETURNS TABLE (
  total_contratos_ativos  BIGINT,
  valor_mensal_total      DECIMAL,
  vencendo_30_dias        BIGINT,
  encerrados_ano          BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) FILTER (WHERE status IN ('ativo','pendente_revisao')),
    SUM(valor_aluguel) FILTER (WHERE status IN ('ativo','pendente_revisao')),
    COUNT(*) FILTER (WHERE status IN ('ativo','pendente_renovacao')
                       AND data_termino <= CURRENT_DATE + 30),
    COUNT(*) FILTER (WHERE status = 'encerrado'
                       AND EXTRACT(YEAR FROM data_encerramento) = EXTRACT(YEAR FROM CURRENT_DATE))
  FROM contratos;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE VIEW v_resumo_por_empresa AS
SELECT
  e.nome_curto,
  e.nome AS empresa_nome,
  COUNT(c.id) FILTER (WHERE c.status IN ('ativo','pendente_revisao')) AS contratos_ativos,
  COUNT(c.id) FILTER (WHERE c.status = 'pendente_renovacao')          AS pendente_renovacao,
  COUNT(c.id) FILTER (WHERE c.status = 'encerrado')                   AS encerrados,
  SUM(c.valor_aluguel) FILTER (WHERE c.status IN ('ativo','pendente_revisao')) AS total_mensal_ativo
FROM empresas e
LEFT JOIN contratos c ON c.empresa_id = e.id
GROUP BY e.id, e.nome_curto, e.nome
ORDER BY contratos_ativos DESC;
