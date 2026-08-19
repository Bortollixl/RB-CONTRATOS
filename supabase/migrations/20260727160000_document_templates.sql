create table if not exists document_templates (
  id text primary key,
  name text not null,
  file_name text not null,
  original_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  created_by text not null,
  contract_id text null,
  is_active boolean default true,
  storage_path text not null
);

create table if not exists template_field_mappings (
  id text primary key,
  template_id text not null references document_templates(id) on delete cascade,
  template_variable text not null,
  data_source text not null,
  field_path text not null,
  label text not null,
  required boolean default false,
  default_value text null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create index if not exists idx_template_field_mappings_template_id on template_field_mappings(template_id);

create index if not exists idx_document_templates_created_by on document_templates(created_by);

create index if not exists idx_document_templates_contract_id on document_templates(contract_id);