export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      aditivos: {
        Row: {
          contrato_id: string
          created_at: string | null
          data_aditivo: string
          data_ate: string | null
          data_de: string | null
          descricao: string | null
          id: string
          nova_agencia: string | null
          nova_conta: string | null
          novo_banco: string | null
          novo_cnpj: string | null
          novo_endereco: string | null
          novo_tipo_conta: Database["public"]["Enums"]["tipo_conta_enum"] | null
          novo_valor_aluguel: number | null
          numero_aditivo:
            | Database["public"]["Enums"]["numero_contrato_enum"]
            | null
          status: Database["public"]["Enums"]["status_aditivo_enum"] | null
          testemunha1_cpf: string | null
          testemunha1_nome: string | null
          testemunha2_cpf: string | null
          testemunha2_nome: string | null
          tipo_aditivo: Database["public"]["Enums"]["tipo_aditivo_enum"]
          updated_at: string | null
          valor_devido: number | null
          titular_conta: string | null
          cpf_cnpj_titular: string | null
          endereco_cep: string | null
          endereco_logradouro: string | null
          endereco_numero: string | null
          endereco_complemento: string | null
          endereco_bairro: string | null
          endereco_municipio: string | null
          endereco_estado: string | null
          cnpj_atual: string | null
          razao_social_atual: string | null
          razao_social_nova: string | null
          dados_incorporacao: string | null
        }
        Insert: {
          contrato_id: string
          created_at?: string | null
          data_aditivo: string
          data_ate?: string | null
          data_de?: string | null
          descricao?: string | null
          id?: string
          nova_agencia?: string | null
          nova_conta?: string | null
          novo_banco?: string | null
          novo_cnpj?: string | null
          novo_endereco?: string | null
          novo_tipo_conta?:
            | Database["public"]["Enums"]["tipo_conta_enum"]
            | null
          novo_valor_aluguel?: number | null
          numero_aditivo?:
            | Database["public"]["Enums"]["numero_contrato_enum"]
            | null
          status?: Database["public"]["Enums"]["status_aditivo_enum"] | null
          testemunha1_cpf?: string | null
          testemunha1_nome?: string | null
          testemunha2_cpf?: string | null
          testemunha2_nome?: string | null
          tipo_aditivo: Database["public"]["Enums"]["tipo_aditivo_enum"]
          updated_at?: string | null
          valor_devido?: number | null
          titular_conta?: string | null
          cpf_cnpj_titular?: string | null
          endereco_cep?: string | null
          endereco_logradouro?: string | null
          endereco_numero?: string | null
          endereco_complemento?: string | null
          endereco_bairro?: string | null
          endereco_municipio?: string | null
          endereco_estado?: string | null
          cnpj_atual?: string | null
          razao_social_atual?: string | null
          razao_social_nova?: string | null
          dados_incorporacao?: string | null
        }
        Update: {
          contrato_id?: string
          created_at?: string | null
          data_aditivo?: string
          data_ate?: string | null
          data_de?: string | null
          descricao?: string | null
          id?: string
          nova_agencia?: string | null
          nova_conta?: string | null
          novo_banco?: string | null
          novo_cnpj?: string | null
          novo_endereco?: string | null
          novo_tipo_conta?:
            | Database["public"]["Enums"]["tipo_conta_enum"]
            | null
          novo_valor_aluguel?: number | null
          numero_aditivo?:
            | Database["public"]["Enums"]["numero_contrato_enum"]
            | null
          status?: Database["public"]["Enums"]["status_aditivo_enum"] | null
          testemunha1_cpf?: string | null
          testemunha1_nome?: string | null
          testemunha2_cpf?: string | null
          testemunha2_nome?: string | null
          tipo_aditivo?: Database["public"]["Enums"]["tipo_aditivo_enum"]
          updated_at?: string | null
          valor_devido?: number | null
          titular_conta?: string | null
          cpf_cnpj_titular?: string | null
          endereco_cep?: string | null
          endereco_logradouro?: string | null
          endereco_numero?: string | null
          endereco_complemento?: string | null
          endereco_bairro?: string | null
          endereco_municipio?: string | null
          endereco_estado?: string | null
          cnpj_atual?: string | null
          razao_social_atual?: string | null
          razao_social_nova?: string | null
          dados_incorporacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aditivos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aditivos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "v_contratos_completo"
            referencedColumns: ["id"]
          },
        ]
      }
      bancos: {
        Row: {
          id: number
          nome: string
        }
        Insert: {
          id?: number
          nome: string
        }
        Update: {
          id?: number
          nome?: string
        }
        Relationships: []
      }
      cidades: {
        Row: {
          id: number
          nome: string
          uf: string
        }
        Insert: {
          id?: number
          nome: string
          uf: string
        }
        Update: {
          id?: number
          nome?: string
          uf?: string
        }
        Relationships: []
      }
      contratos: {
        Row: {
          acordo_contratual:
            | Database["public"]["Enums"]["acordo_contratual_enum"]
            | null
          agencia: string | null
          aprovado_por: string | null
          banco: string | null
          created_at: string | null
          criado_por: string | null
          data_aprovacao: string | null
          data_encerramento: string | null
          data_inicio: string
          data_revisao: string | null
          data_termino: string
          dia_vencimento: number | null
          empresa_id: string
          fazenda_id: string | null
          id: string
          imovel_id: string
          locador_id: string
          motivo_encerramento: string | null
          numero: string
          numero_conta: string | null
          numero_contrato:
            | Database["public"]["Enums"]["numero_contrato_enum"]
            | null
          observacoes: string | null
          periodo_meses: number
          primeiro_pagamento: string | null
          quantidade_caucao: number | null
          revisado_por: string | null
          status: Database["public"]["Enums"]["status_contrato_enum"] | null
          testemunha1_cpf: string | null
          testemunha1_nome: string | null
          testemunha2_cpf: string | null
          testemunha2_nome: string | null
          tipo_conta: Database["public"]["Enums"]["tipo_conta_enum"] | null
          tipo_contrato: Database["public"]["Enums"]["tipo_contrato_enum"]
          tipo_pagamento: Database["public"]["Enums"]["tipo_pagamento_enum"]
          tipo_vinculo: Database["public"]["Enums"]["tipo_vinculo_enum"]
          updated_at: string | null
          valor_aluguel: number
          variacao_poupanca: string | null
        }
        Insert: {
          acordo_contratual?:
            | Database["public"]["Enums"]["acordo_contratual_enum"]
            | null
          agencia?: string | null
          aprovado_por?: string | null
          banco?: string | null
          created_at?: string | null
          criado_por?: string | null
          data_aprovacao?: string | null
          data_encerramento?: string | null
          data_inicio: string
          data_revisao?: string | null
          data_termino: string
          dia_vencimento?: number | null
          empresa_id: string
          fazenda_id?: string | null
          id?: string
          imovel_id: string
          locador_id: string
          motivo_encerramento?: string | null
          numero: string
          numero_conta?: string | null
          numero_contrato?:
            | Database["public"]["Enums"]["numero_contrato_enum"]
            | null
          observacoes?: string | null
          periodo_meses: number
          primeiro_pagamento?: string | null
          quantidade_caucao?: number | null
          revisado_por?: string | null
          status?: Database["public"]["Enums"]["status_contrato_enum"] | null
          testemunha1_cpf?: string | null
          testemunha1_nome?: string | null
          testemunha2_cpf?: string | null
          testemunha2_nome?: string | null
          tipo_conta?: Database["public"]["Enums"]["tipo_conta_enum"] | null
          tipo_contrato: Database["public"]["Enums"]["tipo_contrato_enum"]
          tipo_pagamento?: Database["public"]["Enums"]["tipo_pagamento_enum"]
          tipo_vinculo: Database["public"]["Enums"]["tipo_vinculo_enum"]
          updated_at?: string | null
          valor_aluguel: number
          variacao_poupanca?: string | null
        }
        Update: {
          acordo_contratual?:
            | Database["public"]["Enums"]["acordo_contratual_enum"]
            | null
          agencia?: string | null
          aprovado_por?: string | null
          banco?: string | null
          created_at?: string | null
          criado_por?: string | null
          data_aprovacao?: string | null
          data_encerramento?: string | null
          data_inicio?: string
          data_revisao?: string | null
          data_termino?: string
          dia_vencimento?: number | null
          empresa_id?: string
          fazenda_id?: string | null
          id?: string
          imovel_id?: string
          locador_id?: string
          motivo_encerramento?: string | null
          numero?: string
          numero_conta?: string | null
          numero_contrato?:
            | Database["public"]["Enums"]["numero_contrato_enum"]
            | null
          observacoes?: string | null
          periodo_meses?: number
          primeiro_pagamento?: string | null
          quantidade_caucao?: number | null
          revisado_por?: string | null
          status?: Database["public"]["Enums"]["status_contrato_enum"] | null
          testemunha1_cpf?: string | null
          testemunha1_nome?: string | null
          testemunha2_cpf?: string | null
          testemunha2_nome?: string | null
          tipo_conta?: Database["public"]["Enums"]["tipo_conta_enum"] | null
          tipo_contrato?: Database["public"]["Enums"]["tipo_contrato_enum"]
          tipo_pagamento?: Database["public"]["Enums"]["tipo_pagamento_enum"]
          tipo_vinculo?: Database["public"]["Enums"]["tipo_vinculo_enum"]
          updated_at?: string | null
          valor_aluguel?: number
          variacao_poupanca?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contratos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_fazenda_id_fkey"
            columns: ["fazenda_id"]
            isOneToOne: false
            referencedRelation: "fazendas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_imovel_id_fkey"
            columns: ["imovel_id"]
            isOneToOne: false
            referencedRelation: "imoveis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_locador_id_fkey"
            columns: ["locador_id"]
            isOneToOne: false
            referencedRelation: "locadores"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          ativo: boolean | null
          cep: string | null
          cnpj: string
          complemento: string | null
          created_at: string | null
          endereco: string | null
          estado: string | null
          id: string
          municipio: string | null
          nome: string
          nome_curto: string | null
          numero: string | null
          updated_at: string | null
        }
        Insert: {
          ativo?: boolean | null
          cep?: string | null
          cnpj: string
          complemento?: string | null
          created_at?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          municipio?: string | null
          nome: string
          nome_curto?: string | null
          numero?: string | null
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          cep?: string | null
          cnpj?: string
          complemento?: string | null
          created_at?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          municipio?: string | null
          nome?: string
          nome_curto?: string | null
          numero?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      fazendas: {
        Row: {
          ativo: boolean | null
          centro_custo: string | null
          concat: string | null
          created_at: string | null
          empresa_id: string
          filial: string | null
          id: string
          nome: string
        }
        Insert: {
          ativo?: boolean | null
          centro_custo?: string | null
          concat?: string | null
          created_at?: string | null
          empresa_id: string
          filial?: string | null
          id?: string
          nome: string
        }
        Update: {
          ativo?: boolean | null
          centro_custo?: string | null
          concat?: string | null
          created_at?: string | null
          empresa_id?: string
          filial?: string | null
          id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "fazendas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      pagamentos: {
        Row: {
          id: string
          contrato_id: string
          asaas_payment_id: string | null
          asaas_customer_id: string | null
          tipo_cobranca: string
          valor: number
          vencimento: string
          descricao: string | null
          invoice_url: string | null
          pix_payload: string | null
          status: Database["public"]["Enums"]["status_pagamento_enum"] | null
          data_pagamento: string | null
          criado_por: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          contrato_id: string
          asaas_payment_id?: string | null
          asaas_customer_id?: string | null
          tipo_cobranca: string
          valor: number
          vencimento: string
          descricao?: string | null
          invoice_url?: string | null
          pix_payload?: string | null
          status?: Database["public"]["Enums"]["status_pagamento_enum"] | null
          data_pagamento?: string | null
          criado_por?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          contrato_id?: string
          asaas_payment_id?: string | null
          asaas_customer_id?: string | null
          tipo_cobranca?: string
          valor?: number
          vencimento?: string
          descricao?: string | null
          invoice_url?: string | null
          pix_payload?: string | null
          status?: Database["public"]["Enums"]["status_pagamento_enum"] | null
          data_pagamento?: string | null
          criado_por?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pagamentos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      historico_contratos: {
        Row: {
          contrato_id: string
          created_at: string | null
          id: string
          observacao: string | null
          status_de: Database["public"]["Enums"]["status_contrato_enum"] | null
          status_para: Database["public"]["Enums"]["status_contrato_enum"]
          usuario_id: string | null
        }
        Insert: {
          contrato_id: string
          created_at?: string | null
          id?: string
          observacao?: string | null
          status_de?: Database["public"]["Enums"]["status_contrato_enum"] | null
          status_para: Database["public"]["Enums"]["status_contrato_enum"]
          usuario_id?: string | null
        }
        Update: {
          contrato_id?: string
          created_at?: string | null
          id?: string
          observacao?: string | null
          status_de?: Database["public"]["Enums"]["status_contrato_enum"] | null
          status_para?: Database["public"]["Enums"]["status_contrato_enum"]
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historico_contratos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_contratos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "v_contratos_completo"
            referencedColumns: ["id"]
          },
        ]
      }
      imoveis: {
        Row: {
          ativo: boolean | null
          cep: string | null
          complemento: string | null
          created_at: string | null
          endereco: string
          estado: string | null
          id: string
          locador_id: string
          municipio: string | null
          numero: string | null
          observacoes: string | null
          tem_matricula: boolean | null
          updated_at: string | null
        }
        Insert: {
          ativo?: boolean | null
          cep?: string | null
          complemento?: string | null
          created_at?: string | null
          endereco: string
          estado?: string | null
          id?: string
          locador_id: string
          municipio?: string | null
          numero?: string | null
          observacoes?: string | null
          tem_matricula?: boolean | null
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          cep?: string | null
          complemento?: string | null
          created_at?: string | null
          endereco?: string
          estado?: string | null
          id?: string
          locador_id?: string
          municipio?: string | null
          numero?: string | null
          observacoes?: string | null
          tem_matricula?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "imoveis_locador_id_fkey"
            columns: ["locador_id"]
            isOneToOne: false
            referencedRelation: "locadores"
            referencedColumns: ["id"]
          },
        ]
      }
      laudos_vistoria: {
        Row: {
          area_servico: string | null
          armarios_perfeito_estado:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          banheiro_social: number | null
          boias_caixa_agua:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          chaves_nas_portas:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          chuveiro_eletrico:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          contrato_id: string
          cozinha: number | null
          created_at: string | null
          descarga_funcionando:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          fechaduras_funcionando:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          goteiras: Database["public"]["Enums"]["resposta_vistoria_enum"] | null
          id: string
          imovel_limpo:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          lampadas_funcionando:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          locador_presente: string | null
          loucas_sanitarias:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          observacoes: string | null
          pintura_nova:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          piso_perfeito_estado:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          qto_simples: number | null
          qto_suite: number | null
          responsavel_vistoria: string | null
          fotos: string[] | null
          fotos_itens: Json | null
          rodape_perfeito_estado:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          sala: number | null
          tampas_caixa_luz:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          torneiras_funcionando:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          updated_at: string | null
          vagas_garagem: number | null
          vidros_perfeito_estado:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
        }
        Insert: {
          area_servico?: string | null
          armarios_perfeito_estado?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          banheiro_social?: number | null
          boias_caixa_agua?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          chaves_nas_portas?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          chuveiro_eletrico?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          contrato_id: string
          cozinha?: number | null
          created_at?: string | null
          descarga_funcionando?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          fechaduras_funcionando?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          goteiras?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          id?: string
          imovel_limpo?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          lampadas_funcionando?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          locador_presente?: string | null
          loucas_sanitarias?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          observacoes?: string | null
          pintura_nova?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          piso_perfeito_estado?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          qto_simples?: number | null
          qto_suite?: number | null
          responsavel_vistoria?: string | null
          rodape_perfeito_estado?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          sala?: number | null
          tampas_caixa_luz?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          torneiras_funcionando?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          updated_at?: string | null
          vagas_garagem?: number | null
          vidros_perfeito_estado?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          fotos?: string[] | null
          fotos_itens?: Json | null
        }
        Update: {
          area_servico?: string | null
          armarios_perfeito_estado?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          banheiro_social?: number | null
          boias_caixa_agua?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          chaves_nas_portas?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          chuveiro_eletrico?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          contrato_id?: string
          cozinha?: number | null
          created_at?: string | null
          descarga_funcionando?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          fechaduras_funcionando?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          goteiras?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          id?: string
          imovel_limpo?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          lampadas_funcionando?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          locador_presente?: string | null
          loucas_sanitarias?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          observacoes?: string | null
          pintura_nova?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          piso_perfeito_estado?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          qto_simples?: number | null
          qto_suite?: number | null
          responsavel_vistoria?: string | null
          rodape_perfeito_estado?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          sala?: number | null
          tampas_caixa_luz?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          torneiras_funcionando?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          updated_at?: string | null
          vagas_garagem?: number | null
          vidros_perfeito_estado?:
            | Database["public"]["Enums"]["resposta_vistoria_enum"]
            | null
          fotos?: string[] | null
          fotos_itens?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "laudos_vistoria_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "laudos_vistoria_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "v_contratos_completo"
            referencedColumns: ["id"]
          },
        ]
      }
      locadores: {
        Row: {
          ata_contrato_social: string | null
          ativo: boolean | null
          cep: string | null
          cpf_cnpj: string
          created_at: string | null
          email: string | null
          endereco: string | null
          estado: string | null
          estado_civil: Database["public"]["Enums"]["estado_civil_enum"] | null
          id: string
          municipio: string | null
          nacionalidade: string | null
          nome: string
          numero: string | null
          profissao: string | null
          razao_social: string | null
          rg: string | null
          telefone: string | null
          tipo_vinculo: Database["public"]["Enums"]["tipo_vinculo_enum"]
          updated_at: string | null
        }
        Insert: {
          ata_contrato_social?: string | null
          ativo?: boolean | null
          cep?: string | null
          cpf_cnpj: string
          created_at?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          estado_civil?: Database["public"]["Enums"]["estado_civil_enum"] | null
          id?: string
          municipio?: string | null
          nacionalidade?: string | null
          nome: string
          numero?: string | null
          profissao?: string | null
          razao_social?: string | null
          rg?: string | null
          telefone?: string | null
          tipo_vinculo?: Database["public"]["Enums"]["tipo_vinculo_enum"]
          updated_at?: string | null
        }
        Update: {
          ata_contrato_social?: string | null
          ativo?: boolean | null
          cep?: string | null
          cpf_cnpj?: string
          created_at?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          estado_civil?: Database["public"]["Enums"]["estado_civil_enum"] | null
          id?: string
          municipio?: string | null
          nacionalidade?: string | null
          nome?: string
          numero?: string | null
          profissao?: string | null
          razao_social?: string | null
          rg?: string | null
          telefone?: string | null
          tipo_vinculo?: Database["public"]["Enums"]["tipo_vinculo_enum"]
          updated_at?: string | null
        }
        Relationships: []
      }
      moradores: {
        Row: {
          admissao: string | null
          cargo: string | null
          centro_custo: string | null
          contrato_id: string | null
          created_at: string | null
          data_entrada: string | null
          data_saida: string | null
          empresa_id: string | null
          filial: string | null
          id: string
          matricula: string | null
          nome: string
          rg: string | null
          situacao: string | null
          updated_at: string | null
        }
        Insert: {
          admissao?: string | null
          cargo?: string | null
          centro_custo?: string | null
          contrato_id?: string | null
          created_at?: string | null
          data_entrada?: string | null
          data_saida?: string | null
          empresa_id?: string | null
          filial?: string | null
          id?: string
          matricula?: string | null
          nome: string
          rg?: string | null
          situacao?: string | null
          updated_at?: string | null
        }
        Update: {
          admissao?: string | null
          cargo?: string | null
          centro_custo?: string | null
          contrato_id?: string | null
          created_at?: string | null
          data_entrada?: string | null
          data_saida?: string | null
          empresa_id?: string | null
          filial?: string | null
          id?: string
          matricula?: string | null
          nome?: string
          rg?: string | null
          situacao?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "moradores_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moradores_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "v_contratos_completo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moradores_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      moradores_agregados: {
        Row: {
          created_at: string | null
          data_entrada: string | null
          data_saida: string | null
          id: string
          idade: number | null
          morador_id: string | null
          nome_completo: string | null
          rg: string | null
          vinculo: string | null
        }
        Insert: {
          created_at?: string | null
          data_entrada?: string | null
          data_saida?: string | null
          id?: string
          idade?: number | null
          morador_id?: string | null
          nome_completo?: string | null
          rg?: string | null
          vinculo?: string | null
        }
        Update: {
          created_at?: string | null
          data_entrada?: string | null
          data_saida?: string | null
          id?: string
          idade?: number | null
          morador_id?: string | null
          nome_completo?: string | null
          rg?: string | null
          vinculo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "moradores_agregados_morador_id_fkey"
            columns: ["morador_id"]
            isOneToOne: false
            referencedRelation: "moradores"
            referencedColumns: ["id"]
          },
        ]
      }
      termos_encerramento: {
        Row: {
          alugueis_quitados: boolean | null
          contrato_id: string
          created_at: string | null
          data_assinatura: string | null
          data_encerramento: string
          id: string
          imovel_devolvido_ok: boolean | null
          motivo: string | null
          observacoes: string | null
          status: string | null
        }
        Insert: {
          alugueis_quitados?: boolean | null
          contrato_id: string
          created_at?: string | null
          data_assinatura?: string | null
          data_encerramento: string
          id?: string
          imovel_devolvido_ok?: boolean | null
          motivo?: string | null
          observacoes?: string | null
          status?: string | null
        }
        Update: {
          alugueis_quitados?: boolean | null
          contrato_id?: string
          created_at?: string | null
          data_assinatura?: string | null
          data_encerramento?: string
          id?: string
          imovel_devolvido_ok?: boolean | null
          motivo?: string | null
          observacoes?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "termos_encerramento_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "termos_encerramento_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "v_contratos_completo"
            referencedColumns: ["id"]
          },
        ]
      }
      termos_moradia: {
        Row: {
          assinado: boolean | null
          contrato_id: string
          created_at: string | null
          data_termo: string
          id: string
          morador_id: string | null
        }
        Insert: {
          assinado?: boolean | null
          contrato_id: string
          created_at?: string | null
          data_termo: string
          id?: string
          morador_id?: string | null
        }
        Update: {
          assinado?: boolean | null
          contrato_id?: string
          created_at?: string | null
          data_termo?: string
          id?: string
          morador_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "termos_moradia_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "termos_moradia_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "v_contratos_completo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "termos_moradia_morador_id_fkey"
            columns: ["morador_id"]
            isOneToOne: false
            referencedRelation: "moradores"
            referencedColumns: ["id"]
          },
        ]
      }
      termos_responsabilidade: {
        Row: {
          assinado: boolean | null
          contrato_id: string
          created_at: string | null
          data_termo: string
          id: string
          locador_id: string
          texto_extra: string | null
        }
        Insert: {
          assinado?: boolean | null
          contrato_id: string
          created_at?: string | null
          data_termo: string
          id?: string
          locador_id: string
          texto_extra?: string | null
        }
        Update: {
          assinado?: boolean | null
          contrato_id?: string
          created_at?: string | null
          data_termo?: string
          id?: string
          locador_id?: string
          texto_extra?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "termos_responsabilidade_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "termos_responsabilidade_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "v_contratos_completo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "termos_responsabilidade_locador_id_fkey"
            columns: ["locador_id"]
            isOneToOne: false
            referencedRelation: "locadores"
            referencedColumns: ["id"]
          },
        ]
      }
      notificacoes: {
        Row: {
          id: string
          user_id: string
          tipo: Database["public"]["Enums"]["tipo_notificacao_enum"]
          titulo: string
          mensagem: string
          link: string | null
          lida: boolean
          prioridade: Database["public"]["Enums"]["prioridade_notificacao_enum"]
          dados: Json | null
          criado_em: string
          lida_em: string | null
        }
        Insert: {
          id?: string
          user_id: string
          tipo: Database["public"]["Enums"]["tipo_notificacao_enum"]
          titulo: string
          mensagem: string
          link?: string | null
          lida?: boolean
          prioridade?: Database["public"]["Enums"]["prioridade_notificacao_enum"]
          dados?: Json | null
          criado_em?: string
          lida_em?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          tipo?: Database["public"]["Enums"]["tipo_notificacao_enum"]
          titulo?: string
          mensagem?: string
          link?: string | null
          lida?: boolean
          prioridade?: Database["public"]["Enums"]["prioridade_notificacao_enum"]
          dados?: Json | null
          criado_em?: string
          lida_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notificacoes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "auth.users"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          id: string
          nome: string | null
          email: string | null
          perfil: Database["public"]["Enums"]["perfil_enum"]
          ativo: boolean
          criado_em: string
          atualizado_em: string
        }
        Insert: {
          id: string
          nome?: string | null
          email?: string | null
          perfil: Database["public"]["Enums"]["perfil_enum"]
          ativo?: boolean
          criado_em?: string
          atualizado_em?: string
        }
        Update: {
          id?: string
          nome?: string | null
          email?: string | null
          perfil?: Database["public"]["Enums"]["perfil_enum"]
          ativo?: boolean
          criado_em?: string
          atualizado_em?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "auth.users"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          id: string
          user_id: string
          subscription: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subscription: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subscription?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "auth.users"
            referencedColumns: ["id"]
          },
        ]
      }
      document_templates: {
        Row: {
          id: string
          name: string
          file_name: string
          original_name: string
          mime_type: string
          size_bytes: number
          created_at: string | null
          updated_at: string | null
          created_by: string
          contract_id: string | null
          is_active: boolean | null
          storage_path: string
          tipo_documento:
            | Database["public"]["Enums"]["tipo_documento_enum"]
            | null
        }
        Insert: {
          id: string
          name: string
          file_name: string
          original_name: string
          mime_type: string
          size_bytes: number
          created_at?: string | null
          updated_at?: string | null
          created_by: string
          contract_id?: string | null
          is_active?: boolean | null
          storage_path: string
          tipo_documento?:
            | Database["public"]["Enums"]["tipo_documento_enum"]
            | null
        }
        Update: {
          id?: string
          name?: string
          file_name?: string
          original_name?: string
          mime_type?: string
          size_bytes?: number
          created_at?: string | null
          updated_at?: string | null
          created_by?: string
          contract_id?: string | null
          is_active?: boolean | null
          storage_path?: string
          tipo_documento?:
            | Database["public"]["Enums"]["tipo_documento_enum"]
            | null
        }
        Relationships: []
      }
      template_field_mappings: {
        Row: {
          id: string
          template_id: string
          template_variable: string
          data_source: string
          field_path: string
          label: string
          required: boolean | null
          default_value: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: string
          template_id: string
          template_variable: string
          data_source: string
          field_path: string
          label: string
          required?: boolean | null
          default_value?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          template_id?: string
          template_variable?: string
          data_source?: string
          field_path?: string
          label?: string
          required?: boolean | null
          default_value?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "template_field_mappings_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos_contrato: {
        Row: {
          id: string
          contrato_id: string
          tipo_documento: Database["public"]["Enums"]["tipo_documento_enum"]
          titulo: string
          numero: string | null
          versao: number
          status: Database["public"]["Enums"]["status_documento_enum"]
          data_emissao: string | null
          data_assinatura: string | null
          template_id: string | null
          arquivo_docx: string | null
          arquivo_pdf: string | null
          hash: string | null
          metadata: Json | null
          observacoes: string | null
          criado_por: string | null
          criado_em: string | null
          atualizado_em: string | null
        }
        Insert: {
          id?: string
          contrato_id: string
          tipo_documento: Database["public"]["Enums"]["tipo_documento_enum"]
          titulo: string
          numero?: string | null
          versao?: number
          status?: Database["public"]["Enums"]["status_documento_enum"]
          data_emissao?: string | null
          data_assinatura?: string | null
          template_id?: string | null
          arquivo_docx?: string | null
          arquivo_pdf?: string | null
          hash?: string | null
          metadata?: Json | null
          observacoes?: string | null
          criado_por?: string | null
          criado_em?: string | null
          atualizado_em?: string | null
        }
        Update: {
          id?: string
          contrato_id?: string
          tipo_documento?: Database["public"]["Enums"]["tipo_documento_enum"]
          titulo?: string
          numero?: string | null
          versao?: number
          status?: Database["public"]["Enums"]["status_documento_enum"]
          data_emissao?: string | null
          data_assinatura?: string | null
          template_id?: string | null
          arquivo_docx?: string | null
          arquivo_pdf?: string | null
          hash?: string | null
          metadata?: Json | null
          observacoes?: string | null
          criado_por?: string | null
          criado_em?: string | null
          atualizado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documentos_contrato_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_contrato_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "v_contratos_completo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_contrato_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      historico_documentos: {
        Row: {
          id: string
          documento_id: string
          evento: Database["public"]["Enums"]["evento_documento_enum"]
          descricao: string | null
          usuario_id: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          documento_id: string
          evento: Database["public"]["Enums"]["evento_documento_enum"]
          descricao?: string | null
          usuario_id?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          documento_id?: string
          evento?: Database["public"]["Enums"]["evento_documento_enum"]
          descricao?: string | null
          usuario_id?: string | null
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historico_documentos_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos_contrato"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_contratos_completo: {
        Row: {
          agencia: string | null
          banco: string | null
          centro_custo: string | null
          created_at: string | null
          data_inicio: string | null
          data_termino: string | null
          dia_vencimento: number | null
          dias_para_vencimento: number | null
          empresa_cnpj: string | null
          empresa_curto: string | null
          empresa_nome: string | null
          fazenda_nome: string | null
          filial: string | null
          id: string | null
          imovel_cep: string | null
          imovel_endereco: string | null
          imovel_estado: string | null
          imovel_municipio: string | null
          imovel_numero: string | null
          locador_cpf_cnpj: string | null
          locador_email: string | null
          locador_nome: string | null
          locador_telefone: string | null
          locador_tipo: Database["public"]["Enums"]["tipo_vinculo_enum"] | null
          numero: string | null
          numero_conta: string | null
          numero_contrato:
            | Database["public"]["Enums"]["numero_contrato_enum"]
            | null
          periodo_meses: number | null
          status: Database["public"]["Enums"]["status_contrato_enum"] | null
          tipo_conta: Database["public"]["Enums"]["tipo_conta_enum"] | null
          tipo_contrato:
            | Database["public"]["Enums"]["tipo_contrato_enum"]
            | null
          valor_aluguel: number | null
        }
        Relationships: []
      }
      v_pagamentos: {
        Row: {
          id: string | null
          contrato_id: string | null
          asaas_payment_id: string | null
          asaas_customer_id: string | null
          tipo_cobranca: string | null
          valor: number | null
          vencimento: string | null
          descricao: string | null
          invoice_url: string | null
          pix_payload: string | null
          status: Database["public"]["Enums"]["status_pagamento_enum"] | null
          data_pagamento: string | null
          created_at: string | null
          contrato_numero: string | null
          locador_nome: string | null
          locador_cpf_cnpj: string | null
          imovel_endereco: string | null
          imovel_municipio: string | null
          empresa_curto: string | null
        }
        Relationships: []
      }
      v_contratos_vencendo: {
        Row: {
          data_termino: string | null
          dias_para_vencimento: number | null
          empresa_nome: string | null
          imovel_endereco: string | null
          imovel_municipio: string | null
          locador_nome: string | null
          numero: string | null
          status: Database["public"]["Enums"]["status_contrato_enum"] | null
          valor_aluguel: number | null
        }
        Relationships: []
      }
      v_resumo_por_empresa: {
        Row: {
          contratos_ativos: number | null
          empresa_nome: string | null
          encerrados: number | null
          nome_curto: string | null
          pendente_renovacao: number | null
          total_mensal_ativo: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      gerar_numero_contrato: { Args: never; Returns: string }
      resumo_financeiro: {
        Args: never
        Returns: {
          encerrados_ano: number
          total_contratos_ativos: number
          valor_mensal_total: number
          vencendo_30_dias: number
        }[]
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      acordo_contratual_enum:
        | "COM_CAUCAO"
        | "COM_CAUCAO_IPTU"
        | "COM_IPTU"
        | "COM_CAUCAO_MULTA"
        | "PADRAO"
      estado_civil_enum:
        | "Solteiro"
        | "Solteira"
        | "Casado"
        | "Casada"
        | "Divorciado"
        | "Divorciada"
        | "Vi├║vo"
        | "Vi├║va"
      numero_contrato_enum:
        | "1┬░ Contrato"
        | "1┬░ Aditivo"
        | "2┬░ Aditivo"
        | "3┬░ Aditivo"
        | "4┬░ Aditivo"
        | "5┬░ Aditivo"
        | "6┬░ Aditivo"
        | "7┬░ Aditivo"
      resposta_vistoria_enum: "SIM" | "NAO" | "NA"
      status_aditivo_enum: "pendente" | "assinado" | "cancelado"
      status_contrato_enum:
        | "rascunho"
        | "pendente_revisao"
        | "ativo"
        | "pendente_renovacao"
        | "encerrado"
        | "cancelado"
      tipo_aditivo_enum:
        | "RECIBO_QUITACAO"
        | "ALTERACAO_CONTA"
        | "ALTERACAO_ENDERECO"
        | "ALTERACAO_CNPJ_INCORPORACAO"
        | "COM_CAUCAO_MULTA"
        | "RENOVACAO"
      tipo_conta_enum: "CORRENTE" | "POUPANCA"
      tipo_contrato_enum: "NOVO_INICIAL" | "RENOVACAO"
      tipo_pagamento_enum: "DEPOSITO_TRANSFERENCIA"
      tipo_vinculo_enum: "PESSOA_FISICA" | "PESSOA_JURIDICA"
      status_pagamento_enum:
        | "PENDING"
        | "RECEIVED"
        | "OVERDUE"
        | "CONFIRMED"
        | "CANCELLED"
        | "REFUNDED"
      tipo_documento_enum:
        | "CONTRATO"
        | "TERMO_RESPONSABILIDADE"
        | "TERMO_ENCERRAMENTO"
        | "LAUDO_ENTRADA"
        | "ADITIVO_PRAZO"
        | "ADITIVO_VALOR"
        | "ADITIVO_REAJUSTE"
        | "ADITIVO_ALTERACAO"
        | "RECIBO_QUITACAO"
        | "ALTERACAO_CONTA"
        | "ALTERACAO_ENDERECO"
        | "ALTERACAO_CNPJ_INCORPORACAO"
        | "OUTROS"
      status_documento_enum:
        | "RASCUNHO"
        | "GERADO"
        | "CONVERTIDO"
        | "PENDENTE_ASSINATURA"
        | "ASSINADO"
        | "CANCELADO"
        | "REVISAO"
      evento_documento_enum:
        | "criado"
        | "docx_gerado"
        | "pdf_gerado"
        | "enviado_assinatura"
        | "assinado"
        | "versao_atualizada"
        | "editado"
        | "excluido"
        | "cancelado"
        | "reenviado"
      tipo_notificacao_enum:
        | "novo_contrato"
        | "enviado_conferencia"
        | "contrato_aprovado"
        | "contrato_reprovado"
        | "aguardando_assinatura"
        | "contrato_finalizado"
        | "novo_documento"
        | "documento_recusado"
        | "documento_aprovado"
        | "vencimento_proximo"
        | "contrato_expirado"
        | "comentario_adicionado"
        | "sistema"
      prioridade_notificacao_enum: "baixa" | "media" | "alta"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      acordo_contratual_enum: [
        "COM_CAUCAO",
        "COM_CAUCAO_IPTU",
        "COM_IPTU",
        "COM_CAUCAO_MULTA",
        "PADRAO",
      ],
      estado_civil_enum: [
        "Solteiro",
        "Solteira",
        "Casado",
        "Casada",
        "Divorciado",
        "Divorciada",
        "Vi├║vo",
        "Vi├║va",
      ],
      numero_contrato_enum: [
        "1┬░ Contrato",
        "1┬░ Aditivo",
        "2┬░ Aditivo",
        "3┬░ Aditivo",
        "4┬░ Aditivo",
        "5┬░ Aditivo",
        "6┬░ Aditivo",
        "7┬░ Aditivo",
      ],
      resposta_vistoria_enum: ["SIM", "NAO", "NA"],
      status_aditivo_enum: ["pendente", "assinado", "cancelado"],
      status_contrato_enum: [
        "rascunho",
        "pendente_revisao",
        "ativo",
        "pendente_renovacao",
        "encerrado",
        "cancelado",
      ],
      tipo_aditivo_enum: [
        "RECIBO_QUITACAO",
        "ALTERACAO_CONTA",
        "ALTERACAO_ENDERECO",
        "ALTERACAO_CNPJ_INCORPORACAO",
        "COM_CAUCAO_MULTA",
        "RENOVACAO",
      ],
      tipo_conta_enum: ["CORRENTE", "POUPANCA"],
      tipo_contrato_enum: ["NOVO_INICIAL", "RENOVACAO"],
      tipo_documento_enum: [
        "CONTRATO",
        "TERMO_RESPONSABILIDADE",
        "TERMO_ENCERRAMENTO",
        "LAUDO_ENTRADA",
        "ADITIVO_PRAZO",
        "ADITIVO_VALOR",
        "ADITIVO_REAJUSTE",
        "ADITIVO_ALTERACAO",
        "RECIBO_QUITACAO",
        "ALTERACAO_CONTA",
        "ALTERACAO_ENDERECO",
        "ALTERACAO_CNPJ_INCORPORACAO",
        "OUTROS",
      ],
      status_documento_enum: [
        "RASCUNHO",
        "GERADO",
        "CONVERTIDO",
        "PENDENTE_ASSINATURA",
        "ASSINADO",
        "CANCELADO",
        "REVISAO",
      ],
      evento_documento_enum: [
        "criado",
        "docx_gerado",
        "pdf_gerado",
        "enviado_assinatura",
        "assinado",
        "versao_atualizada",
        "editado",
        "excluido",
        "cancelado",
        "reenviado",
      ],
      prioridade_notificacao_enum: ["baixa", "media", "alta"],
      tipo_notificacao_enum: [
        "novo_contrato",
        "enviado_conferencia",
        "contrato_aprovado",
        "contrato_reprovado",
        "aguardando_assinatura",
        "contrato_finalizado",
        "novo_documento",
        "documento_recusado",
        "documento_aprovado",
        "vencimento_proximo",
        "contrato_expirado",
        "comentario_adicionado",
        "sistema",
      ],
      tipo_pagamento_enum: ["DEPOSITO_TRANSFERENCIA"],
      tipo_vinculo_enum: ["PESSOA_FISICA", "PESSOA_JURIDICA"],
      perfil_enum: ["admin", "gestor", "conferente", "aprovador", "solicitante"],
    },
  },
} as const

