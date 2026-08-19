# RB Contratos 🟢

Sistema completo de gestão de contratos de locação para o Grupo RB Resinas.

## Stack
- **Next.js 15** (App Router + TypeScript)
- **Supabase** (PostgreSQL + Auth + RLS)
- **Tailwind CSS** + DM Serif Display + DM Sans
- **react-hook-form** + Zod (formulários)
- **Vercel** (deploy)

---

## Início Rápido

### 1. Clonar e instalar
```bash
git clone <repo>
cd rb-contratos
npm install
```

### 2. Configurar variáveis de ambiente
```bash
cp .env.local.example .env.local
# Edite .env.local com suas credenciais do Supabase
```

### 3. Criar banco de dados
Acesse o **SQL Editor** do seu projeto Supabase e cole o conteúdo de:
```
supabase/migrations/001_initial.sql
```

Isso cria todas as tabelas, views, funções, triggers, RLS e o seed inicial.

### 4. Rodar em desenvolvimento
```bash
npm run dev
# Acesse http://localhost:3000
```

### 5. Criar usuário admin
No SQL Editor do Supabase, execute:
```sql
-- Cria usuário via Supabase Auth Dashboard
-- OU use o Authentication > Users > Add User
```
Ou pelo Dashboard: **Authentication → Users → Add User**

---

## Deploy na Vercel

```bash
npx vercel --prod
```

Variáveis de ambiente na Vercel:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx
```

---

## Estrutura do Projeto

```
rb-contratos/
├── app/
│   ├── (auth)/login/          # Página de login
│   ├── (dashboard)/
│   │   ├── layout.tsx         # Sidebar + auth guard
│   │   ├── dashboard/         # Painel principal
│   │   ├── contratos/         # Lista + Novo + Detalhe
│   │   ├── aditivos/          # Gestão de aditivos
│   │   ├── locadores/         # CRUD locadores
│   │   ├── imoveis/           # CRUD imóveis
│   │   ├── moradores/         # Banco de moradores
│   │   └── gerador/           # Impressão de contratos
│   └── api/               # API routes
├── components/
│   └── layout/Sidebar.tsx
├── hooks/index.ts             # useContratos, useLocadores...
├── lib/
│   ├── supabase/              # client.ts + server.ts
│   └── utils/formatters.ts
├── types/database.types.ts    # Tipos Supabase
├── supabase/migrations/       # 001_initial.sql
└── middleware.ts              # Auth guard
```

---

## Banco de Dados

### Tabelas principais
| Tabela | Descrição |
|--------|-----------|
| `empresas` | 11 empresas do Grupo RB (pré-inseridas) |
| `fazendas` | Centros de custo por empresa |
| `locadores` | Proprietários dos imóveis (PF e PJ) |
| `imoveis` | Imóveis objeto de locação |
| `contratos` | Contratos de locação (documento principal) |
| `laudos_vistoria` | Laudo de vistoria — Anexo 1 |
| `aditivos` | Alterações contratuais |
| `moradores` | Funcionários em imóveis locados |
| `moradores_agregados` | Dependentes dos moradores |
| `historico_contratos` | Auditoria de mudanças de status |

### Views úteis
```sql
SELECT * FROM v_contratos_completo;    -- dados completos
SELECT * FROM v_contratos_vencendo;    -- vencendo em 60 dias
SELECT * FROM v_resumo_por_empresa;    -- resumo por empresa
SELECT * FROM resumo_financeiro();     -- totais financeiros
SELECT gerar_numero_contrato();        -- próximo número
```

---

## Funcionalidades

- ✅ **Dashboard** com métricas em tempo real (Supabase Realtime)
- ✅ **Formulário multi-step** (6 etapas) para novo contrato
- ✅ **Laudo de Vistoria** integrado ao contrato
- ✅ **Aditivos** (5 tipos: conta, endereço, CNPJ, renovação, quitação)
- ✅ **CRUD** de Locadores, Imóveis, Moradores + Agregados
- ✅ **Alertas de vencimento** (em 15, 30 e 60 dias)
- ✅ **Busca em tempo real** com Supabase full-text
- ✅ **Autenticação** com Supabase Auth + middleware
- ✅ **RLS** (Row Level Security) em todas as tabelas
- ✅ **Auditoria** automática de mudanças de status

---

## Empresas Pré-cadastradas

| Sigla | Razão Social |
|-------|-------------|
| SLB | SLB SOC LUSO BRAS EXTR COM RES LTDA |
| MG | RESINAS MG LTDA |
| RP | RESINAS RP LTDA |
| RS | RB SUL IND E COM LTDA |
| SOCER | SOCER RB INDUSTRIA E COMERCIO LTDA |
| SJ | RESINAS SAO JOAO LTDA |
| SF | RESINAS SAO FRANCISCO LTDA |
| SBento | RESINAS SAO BENTO LTDA |
| SPedro | RESINAS SAO PEDRO LTDA |
| SBerto | RESINAS SAO BERTO LTDA |
| SV | RESINAS SAO VICENTE LTDA |

---

© 2025 Grupo RB Resinas
