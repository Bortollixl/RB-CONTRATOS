-- Habilita Supabase Realtime (Postgres Changes) nas tabelas base do dashboard.
-- As views (v_contratos_completo, v_resumo_por_empresa) não emitem eventos;
-- o frontend assina as tabelas de origem e re-hidrata as views sob demanda.

alter publication supabase_realtime add table contratos;
alter publication supabase_realtime add table aditivos;
alter publication supabase_realtime add table moradores;
alter publication supabase_realtime add table empresas;

-- Garante que o role authenticated possa ler as mudanças (RLS do Postgres é respeitado pelo Realtime).
-- Ajuste conforme as policies já existentes do projeto, se necessário.

-- Replica identity FULL para entregar o registro completo em eventos DELETE/UPDATE.
-- (necessário para o frontend reconstruir os cards agregados sem refetch extra)
alter table contratos  replica identity full;
alter table aditivos   replica identity full;
alter table moradores  replica identity full;
alter table empresas    replica identity full;
