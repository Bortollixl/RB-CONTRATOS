-- ============================================================
-- RB CONTRATOS — SUPABASE DATABASE SCHEMA
-- Sistema de Gestão de Contratos de Locação
-- Baseado em: FORMULÁRIO_PADRÃO_DE_CONTRATO_INICIAL_3.xlsm
-- ============================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for fuzzy search

-- ============================================================
-- 1. EMPRESAS (Locatárias do Grupo RB)
-- ============================================================
CREATE TABLE empresas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        VARCHAR(200) NOT NULL,
  nome_curto  VARCHAR(50),
  cnpj        VARCHAR(18) UNIQUE NOT NULL,
  endereco    TEXT,
  numero      VARCHAR(50),
  complemento TEXT,
  cep         VARCHAR(10),
  municipio   VARCHAR(100),
  estado      VARCHAR(2),
  ativo       BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE empresas IS 'Empresas do Grupo RB que figuram como Locatárias nos contratos';

INSERT INTO empresas (nome, nome_curto, cnpj, endereco, numero, cep, municipio, estado) VALUES
  ('SLB SOC LUSO BRAS EXTR COM RES LTDA', 'SLB', '60369295000108', 'RUA MUNICIPAL MANDURI', NULL, '18780000', 'MANDURI', 'SP'),
  ('RESINAS MG LTDA', 'MG', '04447869000130', 'LOC HORTO FLORESTAL DOS GERAIS', NULL, '39280000', 'BURITIZEIRO', 'MG'),
  ('RESINAS RP LTDA', 'RP', '04692098000146', 'EST DE RIBEIRAO DA VARZEA A ITAPIRAPUA', 'ZONA RURAL', '18385000', 'ITAPIRAPUA PAULISTA', 'SP'),
  ('RB SUL IND E COM LTDA', 'RS', '05744125000301', 'RODOVIA BR 392', 'KM 148, 3 DISTRITO', '96600000', 'CANGUCU', 'RS'),
  ('SOCER RB INDUSTRIA E COMERCIO LTDA', 'SOCER', '01593699001185', 'ROD BR 392', 'KM 148, 3 DISTRITO', '96600000', 'CANGUCU', 'RS'),
  ('RESINAS SAO JOAO LTDA', 'SJ', '16872887000148', 'EST DE BOM SUCESSO A ITAOCA', 'ZONA RURAL', '18475000', 'BOM SUCESSO DE ITARARE', 'SP'),
  ('RESINAS SAO FRANCISCO LTDA', 'SF', '16853834000180', 'ESTRADA MUNICIPAL MANDURI SAO BERTO', 'KM 10 BLOCO 2', '18780000', 'MANDURI', 'SP'),
  ('RESINAS SAO BENTO LTDA', 'SBento', '26788576000159', 'ESTRADA MUNICIPAL DE BURI', 'KM 6', '18290000', 'BURI', 'SP'),
  ('RESINAS SAO PEDRO LTDA', 'SPedro', '27139925000174', 'ESTRADA VICINAL DOMICIANO DE SOUZA', 'KM 11, COND FLORESTAL SAO PEDRO', '18253000', 'GUAREI', 'SP'),
  ('RESINAS SAO BERTO LTDA', 'SBerto', '37105649000187', 'ESTM MANDURI - SAO BERTO', 'KM 10 BLOCO 2', '18780000', 'MANDURI', 'SP'),
  ('RESINAS SAO VICENTE LTDA', 'SV', '32201496000158', 'FAZENDA TUBARANA', 'RETIRINHO - SERRO', '37370000', 'SAO VICENTE DE MINAS', 'MG');


-- ============================================================
-- 2. FAZENDAS / CENTROS DE CUSTO
-- ============================================================
CREATE TABLE fazendas (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id    UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  nome          VARCHAR(200) NOT NULL,
  centro_custo  VARCHAR(10),
  filial        VARCHAR(10),
  concat        VARCHAR(100), -- campo CONCAT do formulário
  ativo         BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE fazendas IS 'Fazendas e Hortos vinculados às empresas — centros de custo';

INSERT INTO fazendas (empresa_id, nome, centro_custo, filial) 
SELECT e.id, f.nome, f.cc, f.filial
FROM (VALUES
  ('60369295000108', 'FAZ. SÃO BERTO',                '502400', 'FA01'),
  ('60369295000108', 'HORTO DE MANDURI',               '502500', 'FA01'),
  ('60369295000108', 'FAZ. FABER CASTELL',             '502600', 'FA01'),
  ('60369295000108', 'CFSP',                           '503100', 'FA01'),
  ('60369295000108', 'SCHALATTER',                     '505600', 'FA01'),
  ('60369295000108', 'FAZ. UBIRAJARA',                 '513300', 'FA01'),
  ('60369295000108', 'FAZ. SANTA BÁRBARA FLORESTAL',   '514700', 'FA01'),
  ('60369295000108', 'HORTO CAJURU',                   '502800', 'FA01'),
  ('60369295000108', 'HORTO BATATAIS',                 '504200', 'FA01'),
  ('60369295000108', 'HORTO DE BENTO QUIRINO',         '522300', 'FA01'),
  ('60369295000108', 'HORTO DE CASA BRANCA',           '505500', 'FA01'),
  ('60369295000108', 'HORTO DE ITIRAPINA',             '504700', 'FA01'),
  ('60369295000108', 'HORTO DE LUIZ ANTONIO',          '504300', 'FA01'),
  ('04447869000130', 'FAZ. PETKOV / BURITIZEIRO',      '506200', 'FB01'),
  ('04692098000146', 'FAZ. SENGÉS',                    '507200', 'FC01'),
  ('04692098000146', 'FAZ. CERRADO DA ROSEIRA',        '517900', 'FC01'),
  ('04692098000146', 'FAZ. GIRASSOL',                  '514600', 'FC02'),
  ('05744125000301', 'FAZ. GUANABARA',                 '518700', 'AD03'),
  ('05744125000220', 'FAZ. PLINIO PAESE',              '518400', 'AD02'),
  ('05744125000220', 'FAZ. FONTANIVE',                 '518500', 'AD02'),
  ('05744125000220', 'FAZ. ARY LEITE',                 '518600', 'AD02'),
  ('16872887000148', 'FAZ. ITAMBÉM',                   '508000', 'FE01'),
  ('16872887000148', 'FAZ. BORDA',                     '508100', 'FE01'),
  ('16872887000148', 'FAZ. RIO DAS PEDRAS',            '508200', 'FE01'),
  ('16853834000180', 'FAZ. SANTA BRANCA',              '509200', 'FF01'),
  ('26788576000159', 'FAZ. TRÊS PINHEIROS',            '513700', 'FI01'),
  ('26788576000159', 'FAZ. FLORESTA',                  '513800', 'FI01'),
  ('26788576000159', 'FAZ. SÃO BENTO',                 '513900', 'FI01')
) AS f(cnpj, nome, cc, filial)
JOIN empresas e ON e.cnpj = f.cnpj;


-- ============================================================
-- 3. LOCADORES (Proprietários dos imóveis)
-- ============================================================
CREATE TYPE tipo_vinculo_enum AS ENUM ('PESSOA_FISICA', 'PESSOA_JURIDICA');
CREATE TYPE estado_civil_enum AS ENUM ('Solteiro', 'Solteira', 'Casado', 'Casada', 'Divorciado', 'Divorciada', 'Viúvo', 'Viúva');

CREATE TABLE locadores (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo_vinculo  tipo_vinculo_enum NOT NULL DEFAULT 'PESSOA_FISICA',
  -- Pessoa Física
  nome          VARCHAR(200) NOT NULL,
  profissao     VARCHAR(100),
  rg            VARCHAR(30),
  cpf_cnpj      VARCHAR(20) UNIQUE NOT NULL,
  nacionalidade VARCHAR(50) DEFAULT 'Brasileira',
  estado_civil  estado_civil_enum,
  -- Pessoa Jurídica extra
  razao_social  VARCHAR(200),
  ata_contrato_social TEXT, -- referência ao doc
  -- Endereço
  endereco      TEXT,
  numero        VARCHAR(20),
  cep           VARCHAR(10),
  municipio     VARCHAR(100),
  estado        VARCHAR(2),
  -- Contato
  email         VARCHAR(200),
  telefone      VARCHAR(20),
  -- Controle
  ativo         BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE locadores IS 'Proprietários/representantes que figuram como Locadores nos contratos';

-- Índice para busca por nome
CREATE INDEX idx_locadores_nome ON locadores USING gin(nome gin_trgm_ops);
CREATE INDEX idx_locadores_cpf_cnpj ON locadores(cpf_cnpj);


-- ============================================================
-- 4. IMÓVEIS
-- ============================================================
CREATE TABLE imoveis (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  locador_id    UUID NOT NULL REFERENCES locadores(id),
  endereco      TEXT NOT NULL,
  numero        VARCHAR(20),
  complemento   TEXT,
  cep           VARCHAR(10),
  municipio     VARCHAR(100),
  estado        VARCHAR(2),
  tem_matricula BOOLEAN DEFAULT true,
  observacoes   TEXT,
  ativo         BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE imoveis IS 'Imóveis objeto dos contratos de locação';

CREATE INDEX idx_imoveis_locador ON imoveis(locador_id);
CREATE INDEX idx_imoveis_municipio ON imoveis(municipio);


-- ============================================================
-- 5. CONTRATOS (Principal)
-- ============================================================
CREATE TYPE tipo_contrato_enum AS ENUM (
  'NOVO_INICIAL',      -- com laudo de vistoria
  'RENOVACAO'          -- sem laudo de vistoria
);

CREATE TYPE tipo_pagamento_enum AS ENUM (
  'DEPOSITO_TRANSFERENCIA'
);

CREATE TYPE acordo_contratual_enum AS ENUM (
  'COM_CAUCAO',
  'COM_CAUCAO_IPTU',
  'COM_IPTU',
  'COM_CAUCAO_MULTA',
  'PADRAO'
);

CREATE TYPE numero_contrato_enum AS ENUM (
  '1° Contrato',
  '1° Aditivo',
  '2° Aditivo',
  '3° Aditivo',
  '4° Aditivo',
  '5° Aditivo',
  '6° Aditivo',
  '7° Aditivo'
);

CREATE TYPE tipo_conta_enum AS ENUM ('CORRENTE', 'POUPANCA');

CREATE TYPE status_contrato_enum AS ENUM (
  'rascunho',
  'pendente_revisao',
  'ativo',
  'pendente_renovacao',
  'encerrado',
  'cancelado'
);

CREATE TABLE contratos (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero                VARCHAR(30) UNIQUE NOT NULL,  -- ex: CT-2025-047

  -- Configuração
  tipo_contrato         tipo_contrato_enum NOT NULL,
  tipo_vinculo          tipo_vinculo_enum NOT NULL,
  tipo_pagamento        tipo_pagamento_enum NOT NULL DEFAULT 'DEPOSITO_TRANSFERENCIA',
  acordo_contratual     acordo_contratual_enum DEFAULT 'COM_CAUCAO',
  quantidade_caucao     INTEGER DEFAULT 1 CHECK (quantidade_caucao BETWEEN 1 AND 3),
  numero_contrato       numero_contrato_enum DEFAULT '1° Contrato',

  -- Partes
  locador_id            UUID NOT NULL REFERENCES locadores(id),
  imovel_id             UUID NOT NULL REFERENCES imoveis(id),
  empresa_id            UUID NOT NULL REFERENCES empresas(id),
  fazenda_id            UUID REFERENCES fazendas(id),

  -- Prazo
  data_inicio           DATE NOT NULL,
  data_termino          DATE NOT NULL,
  periodo_meses         INTEGER NOT NULL CHECK (periodo_meses > 0),

  -- Valor
  valor_aluguel         DECIMAL(12,2) NOT NULL CHECK (valor_aluguel > 0),

  -- Banco
  banco                 VARCHAR(200),
  agencia               VARCHAR(10),
  tipo_conta            tipo_conta_enum DEFAULT 'CORRENTE',
  numero_conta          VARCHAR(30),
  variacao_poupanca     VARCHAR(10),
  dia_vencimento        INTEGER CHECK (dia_vencimento IN (5, 10)),
  primeiro_pagamento    DATE,

  -- Testemunhas
  testemunha1_nome      VARCHAR(200),
  testemunha1_cpf       VARCHAR(14),
  testemunha2_nome      VARCHAR(200),
  testemunha2_cpf       VARCHAR(14),

  -- Encerramento
  data_encerramento     DATE,
  motivo_encerramento   TEXT,

  -- Status e auditoria
  status                status_contrato_enum DEFAULT 'rascunho',
  criado_por            UUID REFERENCES auth.users(id),
  revisado_por          UUID REFERENCES auth.users(id),
  aprovado_por          UUID REFERENCES auth.users(id),
  data_revisao          TIMESTAMPTZ,
  data_aprovacao        TIMESTAMPTZ,
  observacoes           TEXT,
  created_at            TIMESTAMPTZ DEFAULT now(),
  updated_at            TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE contratos IS 'Contratos de locação não residencial — documento principal';

CREATE INDEX idx_contratos_locador   ON contratos(locador_id);
CREATE INDEX idx_contratos_empresa   ON contratos(empresa_id);
CREATE INDEX idx_contratos_imovel    ON contratos(imovel_id);
CREATE INDEX idx_contratos_status    ON contratos(status);
CREATE INDEX idx_contratos_termino   ON contratos(data_termino);
CREATE INDEX idx_contratos_numero    ON contratos(numero);

-- Trigger: atualiza updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_contratos_updated_at
  BEFORE UPDATE ON contratos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_locadores_updated_at
  BEFORE UPDATE ON locadores
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_imoveis_updated_at
  BEFORE UPDATE ON imoveis
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- 6. LAUDO DE VISTORIA (Anexo 1)
-- ============================================================
CREATE TYPE resposta_vistoria_enum AS ENUM ('SIM', 'NAO', 'NA');

CREATE TABLE laudos_vistoria (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id               UUID NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,

  -- Descrição do imóvel (cômodos)
  qto_simples               INTEGER DEFAULT 0,
  qto_suite                 INTEGER DEFAULT 0,
  cozinha                   INTEGER DEFAULT 0,
  area_servico              VARCHAR(10) DEFAULT 'N/A',
  banheiro_social           INTEGER DEFAULT 0,
  sala                      INTEGER DEFAULT 0,
  vagas_garagem             INTEGER DEFAULT 0,

  -- Avaliações (SIM / NÃO / N/A)
  imovel_limpo              resposta_vistoria_enum DEFAULT 'NAO',
  pintura_nova              resposta_vistoria_enum DEFAULT 'NAO',
  fechaduras_funcionando    resposta_vistoria_enum DEFAULT 'NAO',
  chaves_nas_portas         resposta_vistoria_enum DEFAULT 'NAO',
  vidros_perfeito_estado    resposta_vistoria_enum DEFAULT 'NAO',
  chuveiro_eletrico         resposta_vistoria_enum DEFAULT 'NA',
  lampadas_funcionando      resposta_vistoria_enum DEFAULT 'NAO',
  tampas_caixa_luz          resposta_vistoria_enum DEFAULT 'NAO',
  descarga_funcionando      resposta_vistoria_enum DEFAULT 'NAO',
  torneiras_funcionando     resposta_vistoria_enum DEFAULT 'NAO',
  boias_caixa_agua          resposta_vistoria_enum DEFAULT 'NAO',
  loucas_sanitarias         resposta_vistoria_enum DEFAULT 'NAO',
  armarios_perfeito_estado  resposta_vistoria_enum DEFAULT 'NA',
  piso_perfeito_estado      resposta_vistoria_enum DEFAULT 'NAO',
  rodape_perfeito_estado    resposta_vistoria_enum DEFAULT 'NAO',
  goteiras                  resposta_vistoria_enum DEFAULT 'NAO',

  -- Observações obrigatórias em caso de irregularidades
  observacoes               TEXT,

  -- Responsáveis
  responsavel_vistoria      VARCHAR(200), -- nome do responsável empresa
  locador_presente          VARCHAR(200), -- nome do locador

  created_at                TIMESTAMPTZ DEFAULT now(),
  updated_at                TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE laudos_vistoria IS 'Laudo de Vistoria do imóvel — Anexo 1 do contrato';

CREATE TRIGGER trg_laudos_updated_at
  BEFORE UPDATE ON laudos_vistoria
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- 7. ADITIVOS CONTRATUAIS
-- ============================================================
CREATE TYPE tipo_aditivo_enum AS ENUM (
  'RECIBO_QUITACAO',
  'ALTERACAO_CONTA',
  'ALTERACAO_ENDERECO',
  'ALTERACAO_CNPJ_INCORPORACAO',
  'COM_CAUCAO_MULTA',
  'RENOVACAO'
);

CREATE TYPE status_aditivo_enum AS ENUM (
  'pendente',
  'assinado',
  'cancelado'
);

CREATE TABLE aditivos (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id       UUID NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,
  tipo_aditivo      tipo_aditivo_enum NOT NULL,
  numero_aditivo    numero_contrato_enum,
  data_aditivo      DATE NOT NULL,
  descricao         TEXT,

  -- Campos alterados (apenas os relevantes por tipo)
  novo_valor_aluguel  DECIMAL(12,2),
  novo_banco          VARCHAR(200),
  nova_agencia        VARCHAR(10),
  novo_tipo_conta     tipo_conta_enum,
  nova_conta          VARCHAR(30),
  novo_endereco       TEXT,
  novo_cnpj           VARCHAR(18),

  -- Testemunhas do aditivo
  testemunha1_nome  VARCHAR(200),
  testemunha1_cpf   VARCHAR(14),
  testemunha2_nome  VARCHAR(200),
  testemunha2_cpf   VARCHAR(14),

  status            status_aditivo_enum DEFAULT 'pendente',
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE aditivos IS 'Aditivos e alterações aos contratos de locação';

CREATE TRIGGER trg_aditivos_updated_at
  BEFORE UPDATE ON aditivos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- 8. TERMOS DE ENCERRAMENTO E QUITAÇÃO
-- ============================================================
CREATE TABLE termos_encerramento (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id           UUID NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,
  data_encerramento     DATE NOT NULL,
  data_assinatura       DATE,
  motivo                TEXT,
  imovel_devolvido_ok   BOOLEAN,
  alugueis_quitados     BOOLEAN DEFAULT true,
  observacoes           TEXT,
  status                VARCHAR(20) DEFAULT 'pendente',
  created_at            TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE termos_encerramento IS 'Termos de Encerramento e Quitação Contratual';


-- ============================================================
-- 9. TERMOS DE RESPONSABILIDADE (imóvel sem matrícula)
-- ============================================================
CREATE TABLE termos_responsabilidade (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id   UUID NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,
  locador_id    UUID NOT NULL REFERENCES locadores(id),
  data_termo    DATE NOT NULL,
  texto_extra   TEXT,
  assinado      BOOLEAN DEFAULT false,
  created_at    TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE termos_responsabilidade IS 'Termo de Responsabilidade para imóveis sem matrícula';


-- ============================================================
-- 10. BANCO DE MORADORES (funcionários em imóveis locados)
-- ============================================================
CREATE TABLE moradores (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id   UUID REFERENCES contratos(id),
  empresa_id    UUID REFERENCES empresas(id),
  filial        VARCHAR(10),
  matricula     VARCHAR(20),
  nome          VARCHAR(200) NOT NULL,
  rg            VARCHAR(30),
  cargo         VARCHAR(100),
  centro_custo  VARCHAR(10),
  admissao      DATE,
  situacao      VARCHAR(20),  -- NORMAL, AFASTADO, FERIAS
  data_entrada  DATE,
  data_saida    DATE,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE moradores IS 'Banco de controle de moradores — funcionários em imóveis locados';

-- Agregados
CREATE TABLE moradores_agregados (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  morador_id    UUID REFERENCES moradores(id) ON DELETE CASCADE,
  vinculo       VARCHAR(30),  -- FILHO, FILHA, ESPOSO, ESPOSA, etc.
  nome_completo VARCHAR(200),
  rg            VARCHAR(30),
  idade         INTEGER,
  data_entrada  DATE,
  data_saida    DATE,
  created_at    TIMESTAMPTZ DEFAULT now()
);


-- ============================================================
-- 11. TERMOS DE MORADIA
-- ============================================================
CREATE TABLE termos_moradia (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id   UUID NOT NULL REFERENCES contratos(id),
  morador_id    UUID REFERENCES moradores(id),
  data_termo    DATE NOT NULL,
  assinado      BOOLEAN DEFAULT false,
  created_at    TIMESTAMPTZ DEFAULT now()
);


-- ============================================================
-- 12. BANCOS (tabela de referência)
-- ============================================================
CREATE TABLE bancos (
  id    SERIAL PRIMARY KEY,
  nome  VARCHAR(200) NOT NULL UNIQUE
);

INSERT INTO bancos (nome) VALUES
  ('Banco Bradesco S.A.'),
  ('Banco Bradesco Financiamentos S.A.'),
  ('Banco do Brasil S.A.'),
  ('Banco Santander (Brasil) S.A.'),
  ('Itaú Unibanco S.A.'),
  ('Caixa Econômica Federal'),
  ('Banco BTG Pactual S.A.'),
  ('Banco Safra S.A.'),
  ('Banco Inter S.A.'),
  ('Nu Pagamentos S.A'),
  ('Banco Original S.A.'),
  ('Banco Neon S.A.'),
  ('Banco Pan S.A.'),
  ('Banco Votorantim S.A.'),
  ('Banco ABC Brasil S.A.'),
  ('Banco BMG S.A.'),
  ('Banco Daycoval S.A.');


-- ============================================================
-- 13. CIDADES BRASILEIRAS (tabela de referência)
-- ============================================================
CREATE TABLE cidades (
  id      SERIAL PRIMARY KEY,
  nome    VARCHAR(150) NOT NULL,
  uf      VARCHAR(2) NOT NULL,
  UNIQUE(nome, uf)
);

-- (inserir via seed separado — tabela de 5.570 municípios IBGE)


-- ============================================================
-- 14. HISTÓRICO DE STATUS (auditoria)
-- ============================================================
CREATE TABLE historico_contratos (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id   UUID NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,
  status_de     status_contrato_enum,
  status_para   status_contrato_enum NOT NULL,
  observacao    TEXT,
  usuario_id    UUID REFERENCES auth.users(id),
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Trigger automático de histórico
CREATE OR REPLACE FUNCTION log_contrato_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO historico_contratos(contrato_id, status_de, status_para)
    VALUES (NEW.id, OLD.status, NEW.status);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_contrato_status_log
  AFTER UPDATE ON contratos
  FOR EACH ROW EXECUTE FUNCTION log_contrato_status_change();


-- ============================================================
-- 15. VIEWS ÚTEIS
-- ============================================================

-- View: contratos com dados completos (para listagem)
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
  -- Locador
  l.nome              AS locador_nome,
  l.cpf_cnpj          AS locador_cpf_cnpj,
  l.tipo_vinculo      AS locador_tipo,
  l.email             AS locador_email,
  l.telefone          AS locador_telefone,
  -- Imóvel
  i.endereco          AS imovel_endereco,
  i.numero            AS imovel_numero,
  i.municipio         AS imovel_municipio,
  i.estado            AS imovel_estado,
  i.cep               AS imovel_cep,
  -- Empresa
  e.nome              AS empresa_nome,
  e.nome_curto        AS empresa_curto,
  e.cnpj              AS empresa_cnpj,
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

COMMENT ON VIEW v_contratos_completo IS 'Visão consolidada dos contratos com dados de todas as partes';


-- View: contratos vencendo nos próximos 60 dias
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


-- View: resumo por empresa
CREATE OR REPLACE VIEW v_resumo_por_empresa AS
SELECT
  e.nome_curto,
  e.nome AS empresa_nome,
  COUNT(c.id) FILTER (WHERE c.status IN ('ativo','pendente_revisao')) AS contratos_ativos,
  COUNT(c.id) FILTER (WHERE c.status = 'pendente_renovacao')            AS pendente_renovacao,
  COUNT(c.id) FILTER (WHERE c.status = 'encerrado')          AS encerrados,
  SUM(c.valor_aluguel) FILTER (WHERE c.status IN ('ativo','pendente_revisao')) AS total_mensal_ativo
FROM empresas e
LEFT JOIN contratos c ON c.empresa_id = e.id
GROUP BY e.id, e.nome_curto, e.nome
ORDER BY contratos_ativos DESC;


-- ============================================================
-- 16. ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE contratos          ENABLE ROW LEVEL SECURITY;
ALTER TABLE locadores          ENABLE ROW LEVEL SECURITY;
ALTER TABLE imoveis            ENABLE ROW LEVEL SECURITY;
ALTER TABLE laudos_vistoria    ENABLE ROW LEVEL SECURITY;
ALTER TABLE aditivos           ENABLE ROW LEVEL SECURITY;
ALTER TABLE termos_encerramento ENABLE ROW LEVEL SECURITY;
ALTER TABLE moradores          ENABLE ROW LEVEL SECURITY;
ALTER TABLE historico_contratos ENABLE ROW LEVEL SECURITY;

-- Usuários autenticados podem ler tudo
CREATE POLICY "auth_read_all" ON contratos         FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_all" ON locadores         FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_all" ON imoveis           FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_all" ON laudos_vistoria   FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_all" ON aditivos          FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_all" ON moradores         FOR SELECT TO authenticated USING (true);

-- Apenas autenticados podem inserir/atualizar
CREATE POLICY "auth_write" ON contratos       FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_write" ON locadores       FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_write" ON imoveis         FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_write" ON laudos_vistoria FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_write" ON aditivos        FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- ============================================================
-- 17. FUNÇÕES ÚTEIS
-- ============================================================

-- Gera próximo número de contrato sequencial
CREATE OR REPLACE FUNCTION gerar_numero_contrato()
RETURNS VARCHAR AS $$
DECLARE
  ano    INT := EXTRACT(YEAR FROM CURRENT_DATE);
  ultimo INT;
  novo   INT;
BEGIN
  SELECT COALESCE(MAX(CAST(SPLIT_PART(numero, '-', 3) AS INT)), 0)
    INTO ultimo
    FROM contratos
   WHERE numero LIKE 'CT-' || ano || '-%';
  novo := ultimo + 1;
  RETURN 'CT-' || ano || '-' || LPAD(novo::TEXT, 3, '0');
END;
$$ LANGUAGE plpgsql;

-- Resumo financeiro geral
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



