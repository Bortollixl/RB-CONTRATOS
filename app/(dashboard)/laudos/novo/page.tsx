'use client'
import { useState, useEffect, useRef, type ChangeEvent } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle2, Search, Printer, Upload, Camera, Trash2, Loader2, Image as ImageIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'

const ic = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"

const CONDICOES = [
  { key: 'imovel_limpo', label: 'Imóvel Limpo', field: 'imovel_limpo' },
  { key: 'pintura_nova', label: 'Pintura Nova', field: 'pintura_nova' },
  { key: 'fechaduras', label: 'Fechaduras Funcionando', field: 'fechaduras_funcionando' },
  { key: 'chaves', label: 'Chaves nas Portas', field: 'chaves_nas_portas' },
  { key: 'vidros', label: 'Vidros em Perfeito Estado', field: 'vidros_perfeito_estado' },
  { key: 'chuveiro', label: 'Chuveiro Elétrico', field: 'chuveiro_eletrico' },
  { key: 'lampadas', label: 'Lâmpadas Funcionando', field: 'lampadas_funcionando' },
  { key: 'tampas', label: 'Tampas de Caixa de Luz/Tomadas', field: 'tampas_caixa_luz' },
  { key: 'descarga', label: 'Descarga Funcionando', field: 'descarga_funcionando' },
  { key: 'torneiras', label: 'Torneiras Funcionando', field: 'torneiras_funcionando' },
  { key: 'boias', label: "Boias da Caixa d'Água Funcionando", field: 'boias_caixa_agua' },
  { key: 'loucas', label: 'Louças Sanitárias em Perfeito Estado', field: 'loucas_sanitarias' },
  { key: 'armarios', label: 'Armários em Perfeito Estado', field: 'armarios_perfeito_estado' },
  { key: 'piso', label: 'Piso em Perfeito Estado', field: 'piso_perfeito_estado' },
  { key: 'rodape', label: 'Rodapé em Perfeito Estado', field: 'rodape_perfeito_estado' },
  { key: 'goteiras', label: 'Goteiras', field: 'goteiras' },
]

const CAMPO_CONDICAO: Record<string, string> = Object.fromEntries(
  CONDICOES.map(({ key, field }) => [`cond_${key}`, field])
)

const CAMPO_OBS: Record<string, string> = Object.fromEntries(
  CONDICOES.map(({ key, field }) => [`obs_${key}`, `obs_${field}`])
)

interface LaudoFoto {
  file: File
  preview: string
  tipo: 'image' | 'video'
}

function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Mobi|Android|iPhone|iPad|iPod|webOS/i.test(navigator.userAgent)
}

export default function NovoLaudoPage() {
  const router = useRouter()
  const [contratos, setContratos] = useState<any[]>([])
  const [selectedContratoId, setSelectedContratoId] = useState('')
  const [contrato, setContrato] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const [fotos, setFotos] = useState<LaudoFoto[]>([])
  const [fotosUploading, setFotosUploading] = useState(false)
  const [fotosItens, setFotosItens] = useState<Record<string, LaudoFoto[]>>({})
  const [fotosItensUploading, setFotosItensUploading] = useState(false)
  const [showItemModal, setShowItemModal] = useState(false)
  const [selectedItemKey, setSelectedItemKey] = useState<string | null>(null)
  const itemModalFileInputRef = useRef<HTMLInputElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  const getItemLabel = (key: string) => {
    if (key === '_geral_') return 'Foto Geral do Imóvel'
    const found = CONDICOES.find((c) => c.key === key)
    return found ? found.label : key
  }

  const [form, setForm] = useState<any>({
    locador: '', locatario: '', endereco: '', cidade: '', estado: '', cep: '',
    data_inicio: '', data_fim: '',
    qt_quarto: '', qt_quarto_suite: '', qt_cozinha: '', qt_area_servico: '',
    qt_banheiro: '', qt_sala: '', qt_vagas_garagem: '',
    observacoes: '', locador_presente: '', responsavel_vistoria: '',
    cidade: '', data_laudo: '',
    ...Object.fromEntries(CONDICOES.flatMap(({ key }) => [
      [`cond_${key}`, ''],
      [`obs_${key}`, ''],
    ])),
  })
  const s = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }))
  const setCond = (key: string, value: string) => s(`cond_${key}`, form[`cond_${key}`] === value ? '' : value)
  const setObs = (key: string, value: string) => s(`obs_${key}`, value)

  const tipoFromType = (type: string): 'image' | 'video' => (type.startsWith('image/') ? 'image' : 'video')

  const addFotos = (files: File[]) => {
    const novos: LaudoFoto[] = files.map((f) => ({
      file: f,
      preview: URL.createObjectURL(f),
      tipo: tipoFromType(f.type),
    }))
    setFotos((prev) => [...prev, ...novos])
  }

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) addFotos(files)
    e.target.value = ''
  }

  const handleRemoveFoto = (idx: number) => {
    setFotos((prev) => {
      const f = prev[idx]
      if (f?.preview) URL.revokeObjectURL(f.preview)
      return prev.filter((_, i) => i !== idx)
    })
  }

  const handleUploadFotos = async (laudoId: string): Promise<string[]> => {
    if (fotos.length === 0) return []
    setFotosUploading(true)
    const urls: string[] = []
    try {
      for (const f of fotos) {
        const fd = new FormData()
        fd.append('file', f.file)
        fd.append('laudoId', laudoId)
        const res = await fetch('/api/laudos/fotos/upload', { method: 'POST', body: fd })
        const data = await res.json()
        if (res.ok && data.url) urls.push(data.url)
        else console.error('Upload de foto falhou:', data.error || res.statusText)
      }
      return urls
    } finally {
      setFotosUploading(false)
    }
  }

  const handleItemModalFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0 || !selectedItemKey) return
    const novos: LaudoFoto[] = files.map((f) => ({
      file: f,
      preview: URL.createObjectURL(f),
      tipo: tipoFromType(f.type),
    }))
    if (selectedItemKey === '_geral_') {
      setFotos((prev) => [...prev, ...novos])
    } else {
      setFotosItens((prev) => ({
        ...prev,
        [selectedItemKey]: [...(prev[selectedItemKey] || []), ...novos],
      }))
    }
    setSelectedItemKey(null)
    e.target.value = ''
  }

  const openItemModal = () => {
    setShowItemModal(true)
  }

  const selectItem = (key: string) => {
    setSelectedItemKey(key)
    setTimeout(() => itemModalFileInputRef.current?.click(), 50)
  }

  const removeItemFoto = (itemKey: string, idx: number) => {
    setFotosItens((prev) => {
      const arr = prev[itemKey] || []
      const f = arr[idx]
      if (f?.preview) URL.revokeObjectURL(f.preview)
      const newArr = arr.filter((_, i) => i !== idx)
      if (newArr.length === 0) {
        const next = { ...prev }
        delete next[itemKey]
        return next
      }
      return { ...prev, [itemKey]: newArr }
    })
  }

  const handleUploadFotosItens = async (laudoId: string): Promise<Record<string, string[]>> => {
    const itemKeys = Object.keys(fotosItens)
    if (itemKeys.length === 0) return {}
    setFotosItensUploading(true)
    const result: Record<string, string[]> = {}
    try {
      for (const key of itemKeys) {
        const urls: string[] = []
        for (const f of fotosItens[key]) {
          const fd = new FormData()
          fd.append('file', f.file)
          fd.append('laudoId', laudoId)
          fd.append('itemKey', key)
          const res = await fetch('/api/laudos/fotos/upload', { method: 'POST', body: fd })
          const data = await res.json()
          if (res.ok && data.url) urls.push(data.url)
          else console.error('Upload de foto do item falhou:', data.error || res.statusText)
        }
        if (urls.length > 0) result[key] = urls
      }
      return result
    } finally {
      setFotosItensUploading(false)
    }
  }


  const hoje = new Date()
  const dataAtual = hoje.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

  useEffect(() => {
    const sb = createClient()
    sb.from('v_contratos_completo').select('id,numero,locador_nome,imovel_endereco,imovel_municipio,imovel_estado,imovel_cep,data_inicio,data_termino,valor_aluguel,status')
      .in('status', ['ativo','pendente_revisao','pendente_renovacao'])
      .order('created_at', { ascending: false })
      .then(({ data }) => setContratos(data ?? []))
  }, [])

  useEffect(() => {
    setIsMobile(isMobileDevice())
  }, [])

   useEffect(() => {
     if (!selectedContratoId) return
     setLoading(true)
     const sb = createClient()
     sb.from('v_contratos_completo').select('*').eq('id', selectedContratoId).single()
       .then(({ data }) => {
         if (data) {
           setContrato(data as any)
           setForm((f: any) => ({
             ...f,
             locador: (data as any).locador_nome || '',
             locatario: (data as any).empresa_nome || '',
             endereco: [(data as any).imovel_endereco, (data as any).imovel_numero].filter(Boolean).join(', '),
             cidade: (data as any).imovel_municipio || '',
             estado: (data as any).imovel_estado || '',
             cep: (data as any).imovel_cep || '',
             data_laudo: dataAtual,
             data_inicio: (data as any).data_inicio || '',
             data_fim: (data as any).data_termino || '',
           }))
         }
         setLoading(false)
       })
   }, [selectedContratoId])

  const handleSave = async () => {
    if (!selectedContratoId) return
    setSaving(true)
    try {
      const sb = createClient()

      const { count } = await sb.from('laudos_vistoria').select('*', { count: 'exact', head: true })
      const numero = (count || 0) + 1
      const dataFormatada = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
      const nomeLocador = (form.locador_presente || form.locador || 'SEM-NOME').replace(/[^a-zA-Z0-9À-ú ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase()
      const nomeDocumento = `LAUDO-${nomeLocador}-${dataFormatada}-${numero}`

      const { data: laudo, error } = await sb.from('laudos_vistoria').insert({
        nome_documento: nomeDocumento,
        contrato_id: selectedContratoId,
        locador_presente: form.locador_presente || null,
        responsavel_vistoria: form.responsavel_vistoria || null,
        qto_simples: Number(form.qt_quarto) || 0,
        qto_suite: Number(form.qt_quarto_suite) || 0,
        cozinha: Number(form.qt_cozinha) || 0,
        area_servico: String(form.qt_area_servico || ''),
        banheiro_social: Number(form.qt_banheiro) || 0,
        sala: Number(form.qt_sala) || 0,
        vagas_garagem: Number(form.qt_vagas_garagem) || 0,
        observacoes: form.observacoes || null,
        imovel_limpo: form['cond_imovel_limpo'] === 'sim' ? 'SIM' : form['cond_imovel_limpo'] === 'nao' ? 'NAO' : (form['cond_imovel_limpo'] === 'na' ? 'NA' : null),
        pintura_nova: form['cond_pintura_nova'] === 'sim' ? 'SIM' : form['cond_pintura_nova'] === 'nao' ? 'NAO' : (form['cond_pintura_nova'] === 'na' ? 'NA' : null),
        fechaduras_funcionando: form['cond_fechaduras'] === 'sim' ? 'SIM' : form['cond_fechaduras'] === 'nao' ? 'NAO' : (form['cond_fechaduras'] === 'na' ? 'NA' : null),
        chaves_nas_portas: form['cond_chaves'] === 'sim' ? 'SIM' : form['cond_chaves'] === 'nao' ? 'NAO' : (form['cond_chaves'] === 'na' ? 'NA' : null),
        vidros_perfeito_estado: form['cond_vidros'] === 'sim' ? 'SIM' : form['cond_vidros'] === 'nao' ? 'NAO' : (form['cond_vidros'] === 'na' ? 'NA' : null),
        chuveiro_eletrico: form['cond_chuveiro'] === 'sim' ? 'SIM' : form['cond_chuveiro'] === 'nao' ? 'NAO' : (form['cond_chuveiro'] === 'na' ? 'NA' : null),
        lampadas_funcionando: form['cond_lampadas'] === 'sim' ? 'SIM' : form['cond_lampadas'] === 'nao' ? 'NAO' : (form['cond_lampadas'] === 'na' ? 'NA' : null),
        tampas_caixa_luz: form['cond_tampas'] === 'sim' ? 'SIM' : form['cond_tampas'] === 'nao' ? 'NAO' : (form['cond_tampas'] === 'na' ? 'NA' : null),
        descarga_funcionando: form['cond_descarga'] === 'sim' ? 'SIM' : form['cond_descarga'] === 'nao' ? 'NAO' : (form['cond_descarga'] === 'na' ? 'NA' : null),
        torneiras_funcionando: form['cond_torneiras'] === 'sim' ? 'SIM' : form['cond_torneiras'] === 'nao' ? 'NAO' : (form['cond_torneiras'] === 'na' ? 'NA' : null),
        boias_caixa_agua: form['cond_boias'] === 'sim' ? 'SIM' : form['cond_boias'] === 'nao' ? 'NAO' : (form['cond_boias'] === 'na' ? 'NA' : null),
        loucas_sanitarias: form['cond_loucas'] === 'sim' ? 'SIM' : form['cond_loucas'] === 'nao' ? 'NAO' : (form['cond_loucas'] === 'na' ? 'NA' : null),
        armarios_perfeito_estado: form['cond_armarios'] === 'sim' ? 'SIM' : form['cond_armarios'] === 'nao' ? 'NAO' : (form['cond_armarios'] === 'na' ? 'NA' : null),
        piso_perfeito_estado: form['cond_piso'] === 'sim' ? 'SIM' : form['cond_piso'] === 'nao' ? 'NAO' : (form['cond_piso'] === 'na' ? 'NA' : null),
        rodape_perfeito_estado: form['cond_rodape'] === 'sim' ? 'SIM' : form['cond_rodape'] === 'nao' ? 'NAO' : (form['cond_rodape'] === 'na' ? 'NA' : null),
        goteiras: form['cond_goteiras'] === 'sim' ? 'SIM' : form['cond_goteiras'] === 'nao' ? 'NAO' : (form['cond_goteiras'] === 'na' ? 'NA' : null),
        obs_imovel_limpo: form['obs_imovel_limpo'] || null,
        obs_pintura_nova: form['obs_pintura_nova'] || null,
        obs_fechaduras: form['obs_fechaduras'] || null,
        obs_chaves: form['obs_chaves'] || null,
        obs_vidros: form['obs_vidros'] || null,
        obs_chuveiro: form['obs_chuveiro'] || null,
        obs_lampadas: form['obs_lampadas'] || null,
        obs_tampas: form['obs_tampas'] || null,
        obs_descarga: form['obs_descarga'] || null,
        obs_torneiras: form['obs_torneiras'] || null,
        obs_boias: form['obs_boias'] || null,
        obs_loucas: form['obs_loucas'] || null,
        obs_armarios: form['obs_armarios'] || null,
        obs_piso: form['obs_piso'] || null,
        obs_rodape: form['obs_rodape'] || null,
        obs_goteiras: form['obs_goteiras'] || null,
      }).select().single()

      if (error) throw error

      const fotoUrls = await handleUploadFotos((laudo as any)?.id)
      if (fotoUrls.length > 0) {
        const { error: fotoUpdateError } = await (sb.from('laudos_vistoria') as any)
          .update({ fotos: fotoUrls })
          .eq('id', (laudo as any)?.id)
        if (fotoUpdateError) console.error('Erro ao salvar fotos do laudo:', fotoUpdateError)
      }

      const fotosItensUrls = await handleUploadFotosItens((laudo as any)?.id)
      if (Object.keys(fotosItensUrls).length > 0) {
        const payload = JSON.parse(JSON.stringify(fotosItensUrls))
        try {
          const { error: fotosItensUpdateError } = await (sb.from('laudos_vistoria') as any)
            .update({ fotos_itens: payload })
            .eq('id', (laudo as any)?.id)
          if (fotosItensUpdateError) {
            console.error('Erro ao salvar fotos dos itens:', fotosItensUpdateError)
          }
        } catch (e) {
          console.error('Falha ao atualizar fotos_itens:', e)
        }
      }

      try {
        await fetch('/api/laudos/gerar-documento', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ laudoId: (laudo as any)?.id, contratoId: selectedContratoId }),
        })
      } catch (e) {
        console.error('Erro ao criar documento do laudo:', e)
      }

      window.location.href = `/gerador?categoria=laudo&contratoId=${selectedContratoId}&laudoId=${(laudo as any)?.id}`
    } catch (err) {
      console.error('Erro ao salvar laudo:', err)
      alert('Erro ao salvar laudo. Verifique o console.')
    } finally {
      setSaving(false)
    }
  }

  const handlePrint = async () => {
    if (!selectedContratoId || !contrato) return
    try {
      const [htmlRes, cssRes] = await Promise.all([
        fetch('/templates/laudo-vistoria.html'),
        fetch('/templates/laudo-vistoria.css'),
      ])
      if (!htmlRes.ok || !cssRes.ok) {
        alert('Erro ao carregar o template de impressão. Verifique os arquivos em /templates/.')
        return
      }
      let html = await htmlRes.text()
      const css = await cssRes.text()

      const replace = (key: string, value: string) => {
        const escaped = value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        html = html.replaceAll(`{{${key}}}`, escaped)
      }

      replace('locador', form.locador || '')
      replace('locatario', form.locatario || '')
      replace('endereco', form.endereco || '')
      replace('cidade', form.cidade || '')
      replace('estado', form.estado || '')
      replace('cep', form.cep || '')
      replace('data_inicio', form.data_inicio || '')
      replace('data_fim', form.data_fim || '')
      replace('qt_quarto_simples', form.qt_quarto || '')
      replace('qt_quarto_suite', form.qt_quarto_suite || '')
      replace('qt_cozinha', form.qt_cozinha || '')
      replace('qt_area_servico', form.qt_area_servico || '')
      replace('qt_banheiro_social', form.qt_banheiro || '')
      replace('qt_sala', form.qt_sala || '')
      replace('qt_vagas_garagem', form.qt_vagas_garagem || '')

      replace('nome_documento', form.nome_documento || 'LAUDO-VISTORIA')

      CONDICOES.forEach(({ key }) => {
        const val = form[`cond_${key}`] || ''
        if (val === 'sim') {
          html = html.replaceAll(`name="cond_${key}" value="sim"`, `name="cond_${key}" value="sim" checked`)
        } else if (val === 'nao') {
          html = html.replaceAll(`name="cond_${key}" value="nao"`, `name="cond_${key}" value="nao" checked`)
        } else if (val === 'na') {
          html = html.replaceAll(`name="cond_${key}" value="na"`, `name="cond_${key}" value="na" checked`)
        }
        replace(`obs_${key}`, form[`obs_${key}`] || '')
      })

      replace('data_laudo', form.data_laudo || dataAtual)

      html = html.replace(/<link[^>]*laudo-vistoria\.css[^>]*>/i, '')
      if (html.includes('</head>')) {
        html = html.replace('</head>', `<style>${css}</style></head>`)
      } else {
        html = `<style>${css}</style>` + html
      }
      html = html.replace(/\{\{.*?\}\}/g, '')

      const todasFotos = [...fotos]
      const fotosOrdenadasPorItem = CONDICOES.flatMap(({ key, label }) => {
        const arr = fotosItens[key] || []
        return arr.map((f) => ({ ...f, label }))
      })
      const todasAsFotos = [...todasFotos, ...fotosOrdenadasPorItem]

      const fotosPageStyle = `
        .fotos-page { page-break-before: always; break-inside: avoid; width: 297mm; height: 210mm; padding: 4mm; box-sizing: border-box; }
        .fotos-grid { display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 2px; width: 100%; height: 100%; }
        .foto-item { position: relative; width: 100%; height: 100%; min-width: 0; min-height: 0; overflow: hidden; }
        .foto-item img, .foto-item video { width: 100%; height: 100%; object-fit: cover; display: block; }
        .foto-title { position: absolute; top: 3px; left: 4px; z-index: 2; font-weight: 700; font-size: 9px; text-transform: uppercase; color: #000; background: rgba(255,255,255,0.85); padding: 2px 5px; border-radius: 2px; }
      `
      let fotosPageHtml = ''
      if (todasAsFotos.length > 0) {
        fotosPageHtml = `<div class="fotos-page"><div class="fotos-grid">`
        todasAsFotos.forEach((f) => {
          fotosPageHtml += `<div class="foto-item">`
          if (f.tipo === 'image') {
            fotosPageHtml += `<img src="${f.preview}" alt="${f.label || 'Foto do imóvel'}">`
          } else {
            fotosPageHtml += `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:10px;color:#555;">▶ VÍDEO<br><span style="font-size:8px;word-break:break-all">${f.file.name}</span></div>`
          }
          const title = f.label ? f.label.toUpperCase() : 'FOTO'
          fotosPageHtml += `<div class="foto-title">${title}</div>`
          fotosPageHtml += `</div>`
        })
        fotosPageHtml += '</div></div>'
      }

      const printCssExtra = `<style>${fotosPageStyle}</style>`
      html = html.replace(/<\/body>/i, printCssExtra + fotosPageHtml + '</body>')

      const win = window.open('', '_blank', 'width=1200,height=800')
      if (!win) {
        alert('Popup bloqueado. Permita popups para imprimir o laudo.')
        return
      }
      win.document.write(html)
      win.document.close()
      setTimeout(() => { win.print() }, 250)
    } catch (err) {
      console.error('Erro ao imprimir:', err)
      alert('Erro ao preparar a impressão. Verifique o console para mais detalhes.')
    }
  }

  const filtered = contratos.filter(c =>
    c.numero?.toLowerCase().includes(search.toLowerCase()) ||
    c.locador_nome?.toLowerCase().includes(search.toLowerCase()) ||
    c.imovel_endereco?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
          <a href="/contratos" className="hover:text-verde">Contratos</a><span>/</span>
          <span className="text-gray-700 font-medium">Laudo de Vistoria</span>
        </div>
        <h1 className="font-serif text-4xl text-gray-900">Laudo de Vistoria</h1>
        <p className="text-sm text-gray-400 mt-1">Selecione um contrato para iniciar o laudo</p>
      </div>

      <style>{`
        .laudo-excel {
          font-family: Arial, Helvetica, sans-serif;
          font-size: 10px;
          line-height: 1.25;
          color: #000;
          background: #fff;
        }
        .laudo-excel table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #000;
          font-size: 10px;
          margin-bottom: 4px;
        }
        .laudo-excel th,
        .laudo-excel td {
          border: 1px solid #000;
          padding: 0px 2px;
          vertical-align: middle;
          height: 20px;
        }
        .laudo-excel th {
          background: #f0f0f0;
          font-weight: 700;
          font-size: 10px;
          text-align: center;
          text-transform: uppercase;
        }
        .laudo-excel td {
          font-size: 10px;
          text-align: left;
        }
        .laudo-excel .header-table td {
          height: auto;
          padding: 1px;
          vertical-align: top;
        }
        .laudo-excel .header-title {
          text-align: center;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 2px;
          border-bottom: 1px solid #000;
        }
        .laudo-excel .header-info {
          font-size: 10px;
        }
        .laudo-excel .header-info td {
          height: auto;
          padding: 1px 2px;
        }
        .laudo-excel .label {
          font-weight: 700;
          text-transform: uppercase;
          font-size: 10px;
          white-space: nowrap;
        }
        .laudo-excel input[type="text"],
        .laudo-excel input[type="number"] {
          border: 1px solid #000;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 10px;
          padding: 1px 2px;
          background: #fff;
          color: #000;
          width: 100%;
        }
        .laudo-excel input[type="number"] {
          text-align: center;
          width: 40px;
          height: 16px;
        }
        .laudo-excel input[type="checkbox"] {
          width: 12px;
          height: 12px;
          border: 1px solid #000;
          accent-color: #000;
          cursor: pointer;
        }
        .laudo-excel .obs-field {
          border: 1px solid #000;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 10px;
          padding: 1px 2px;
          background: #fff;
          color: #000;
          width: 100%;
          height: 20px;
        }
        .laudo-excel .signature-line {
          border-top: 1px solid #000;
          padding-top: 3px;
          margin-top: 20px;
          text-align: center;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }
        .laudo-excel .footer-table td {
          border: none;
          padding: 1px;
          height: auto;
        }
        @media print {
          @page {
            size: A4 landscape;
            margin: 4mm 4mm;
          }
          html, body {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .laudo-excel table {
            page-break-inside: avoid;
          }
        }
      `}</style>

      <div className="space-y-6">
        {!selectedContratoId ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="bg-verde px-7 py-5"><h3 className="text-white font-semibold text-[15px]">Selecionar Contrato</h3></div>
            <div className="p-7">
              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Buscar Contrato</label>
                <div className="relative">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Número, locador ou endereço..."
                    className={`${ic} pl-10`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 max-h-64 overflow-auto">
                {filtered.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedContratoId(c.id)}
                    className={`text-left p-4 rounded-xl border transition-all ${c.id === selectedContratoId ? 'border-verde bg-verde-suave/40' : 'border-gray-200 hover:border-verde/40 hover:bg-gray-50'}`}
                  >
                    <p className="text-sm font-bold text-gray-900">{c.numero}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{c.locador_nome}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{c.imovel_endereco} — {c.imovel_municipio}/{c.imovel_estado}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="laudo-excel">
            <div className="no-print flex items-center justify-between mb-4">
              <button onClick={() => setSelectedContratoId('')} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition">
                ← Voltar para seleção
              </button>
              <div className="flex gap-3">
                <button onClick={handlePrint} className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition flex items-center gap-2">
                  <Printer size={15}/> Imprimir
                </button>
                <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2">
                  {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
                  <CheckCircle2 size={15}/> Salvar Laudo
                </button>
              </div>
            </div>

            <div className="no-print mb-4">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <ImageIcon size={16}/> Fotos / Vídeos do Imóvel
                  </h3>
                  <span className="text-[11px] text-gray-400">{fotos.length} arquivo(s) anexado(s)</span>
                </div>

                <div className="flex gap-2 mb-3">
                  <label className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition cursor-pointer">
                    <Upload size={14}/> Anexar Arquivos
                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </label>
                  <button onClick={openItemModal} className="flex items-center gap-2 px-3 py-2 bg-verde text-white rounded-xl text-sm font-bold hover:brightness-95 transition">
                    <Camera size={14}/> Anexar por Item Avaliado
                  </button>
                  {isMobile && (
                    <label className="flex items-center gap-2 px-3 py-2 bg-verde text-white rounded-xl text-sm font-bold hover:brightness-95 transition cursor-pointer">
                      <Camera size={14}/> Tirar Foto
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {showItemModal && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4">
                      <div className="p-5 border-b border-gray-100">
                        <h3 className="text-sm font-bold text-gray-700">Anexar Foto por Item Avaliado</h3>
                        <p className="text-xs text-gray-400 mt-1">Selecione o item para adicionar a foto</p>
                      </div>
                      <div className="p-4 max-h-80 overflow-auto">
                        <button
                          onClick={() => selectItem('_geral_')}
                          className={`w-full text-left px-4 py-3 rounded-xl border transition mb-2 ${selectedItemKey === '_geral_' ? 'border-verde bg-verde-suave/40' : 'border-gray-200 hover:border-verde hover:bg-verde-suave/30'}`}
                        >
                          <p className="text-sm font-bold text-gray-800">Foto Geral do Imóvel</p>
                          <p className="text-xs text-gray-400">Anexa à seção geral de fotos</p>
                          {fotos.length > 0 && <p className="text-xs text-verde font-bold mt-1">{fotos.length} foto(s) anexada(s)</p>}
                        </button>
                        {CONDICOES.map(({ key, label }) => {
                          const hasPhotos = !!fotosItens[key]?.length
                          const isSelected = selectedItemKey === key
                          return (
                            <div
                              key={key}
                              onClick={() => selectItem(key)}
                              className={`w-full text-left px-4 py-3 rounded-xl border transition mb-2 cursor-pointer ${isSelected ? 'border-verde bg-verde-suave/40' : 'border-gray-200 hover:border-verde hover:bg-verde-suave/30'}`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-sm font-bold text-gray-800">{label}</p>
                                  <p className="text-xs text-gray-400">Anexa fotos a este item avaliado</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  {hasPhotos && (
                                    <span className="text-xs text-verde font-bold bg-verde-suave/50 px-2 py-0.5 rounded-full">
                                      {fotosItens[key].length}
                                    </span>
                                  )}
                                  {isSelected && (
                                    <span className="text-xs text-white font-bold bg-verde px-2 py-0.5 rounded-full">
                                      SELECIONADO
                                    </span>
                                  )}
                                </div>
                              </div>
                              {isSelected && fotosItens[key]?.length > 0 && (
                                <div className="flex gap-2 mt-2 flex-wrap">
                                  {fotosItens[key].map((f, idx) => (
                                    <div key={idx} className="relative">
                                      <img src={f.preview} alt={label} className="w-16 h-16 object-cover rounded-lg border border-verde" />
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); removeItemFoto(key, idx) }}
                                        className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center"
                                      >
                                        <Trash2 size={8}/>
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                      <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
                        <button onClick={() => { setShowItemModal(false); setSelectedItemKey(null) }} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition">
                          Fechar
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <input
                  ref={itemModalFileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={handleItemModalFileSelect}
                  className="hidden"
                />

                 {fotos.length > 0 && (
                   <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                     {fotos.map((f, idx) => (
                       <div key={idx} className="relative group">
                         {f.tipo === 'image' ? (
                           <img src={f.preview} alt="preview" className="w-full h-24 object-contain bg-gray-50 rounded-lg border border-gray-200" />
                         ) : (
                           <video src={f.preview} className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                         )}
                         <button
                           type="button"
                           onClick={() => handleRemoveFoto(idx)}
                           className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                         >
                           <Trash2 size={10}/>
                         </button>
                         <span className="block text-[10px] text-gray-500 mt-1 truncate">{f.file.name}</span>
                       </div>
                     ))}
                   </div>
                 )}

                 {Object.keys(fotosItens).length > 0 && (
                   <div className="mt-6">
                     <h3 className="text-sm font-bold text-gray-700 mb-3">Fotos por Item Avaliado</h3>
                     <div className="space-y-4">
                       {CONDICOES.map(({ key, label }) => {
                         const itemFotos = fotosItens[key]
                         if (!itemFotos || itemFotos.length === 0) return null
                         return (
                           <div key={key} className="bg-gray-50 rounded-xl border border-gray-100 p-3">
                             <div className="flex items-center justify-between mb-2">
                               <p className="text-sm font-bold text-gray-800">{label}</p>
                               <span className="text-[11px] text-verde font-bold">{itemFotos.length} foto(s)</span>
                             </div>
                             <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                               {itemFotos.map((f, idx) => (
                                 <div key={idx} className="relative group">
                                   {f.tipo === 'image' ? (
                                     <img src={f.preview} alt={label} className="w-full h-20 object-contain bg-white rounded-lg border border-gray-200" />
                                   ) : (
                                     <video src={f.preview} className="w-full h-20 object-cover rounded-lg border border-gray-200" />
                                   )}
                                   <button
                                     type="button"
                                     onClick={() => removeItemFoto(key, idx)}
                                     className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                                   >
                                     <Trash2 size={8}/>
                                   </button>
                                 </div>
                               ))}
                             </div>
                           </div>
                         )
                       })}
                     </div>
                   </div>
                 )}

                {fotosUploading && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-3">
                    <Loader2 size={12} className="animate-spin"/> Enviando fotos...
                  </div>
                )}
              </div>
            </div>

            <table className="header-table">
              <tbody>
                <tr>
                  <td colSpan={2} className="header-title">Laudo de Vistoria de Imóvel</td>
                </tr>
                <tr>
                  <td style={{ width: '50%' }}>
                    <table className="header-info">
                      <tbody>
                        <tr>
                          <td className="label">Locador:</td>
                          <td><input type="text" value={form.locador} onChange={(e) => s('locador', e.target.value)} /></td>
                        </tr>
                        <tr>
                          <td className="label">Locatário:</td>
                          <td><input type="text" value={form.locatario} onChange={(e) => s('locatario', e.target.value)} /></td>
                        </tr>
                        <tr>
                          <td className="label">Endereço:</td>
                          <td><input type="text" value={form.endereco} onChange={(e) => s('endereco', e.target.value)} /></td>
                        </tr>
                        <tr>
                          <td className="label">Cidade:</td>
                          <td><input type="text" value={form.cidade} onChange={(e) => s('cidade', e.target.value)} /></td>
                        </tr>
                        <tr>
                          <td className="label">Estado:</td>
                          <td><input type="text" value={form.estado} onChange={(e) => s('estado', e.target.value)} style={{ width: '60px' }} /></td>
                        </tr>
                        <tr>
                          <td className="label">CEP:</td>
                          <td><input type="text" value={form.cep} onChange={(e) => s('cep', e.target.value)} style={{ width: '100px' }} /></td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                  <td style={{ width: '50%' }}>
                    <table className="header-info">
                      <tbody>
                        <tr>
                          <td className="label">Início:</td>
                          <td><input type="text" value={form.data_inicio} onChange={(e) => s('data_inicio', e.target.value)} style={{ width: '100px' }} /></td>
                        </tr>
                        <tr>
                          <td className="label">Término:</td>
                          <td><input type="text" value={form.data_fim} onChange={(e) => s('data_fim', e.target.value)} style={{ width: '100px' }} /></td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>

            <table>
              <tbody>
                <tr>
                  <th colSpan={7}>Descrição do Imóvel (Cômodos e Ambientes) - Quantidade</th>
                </tr>
                <tr>
                  <th style={{ width: '14%' }}>Quarto</th>
                  <th style={{ width: '14%' }}>Quarto Suíte</th>
                  <th style={{ width: '14%' }}>Cozinha</th>
                  <th style={{ width: '14%' }}>Área</th>
                  <th style={{ width: '14%' }}>Banheiro</th>
                  <th style={{ width: '14%' }}>Sala</th>
                  <th style={{ width: '16%' }}>Vagas Garagem</th>
                </tr>
                <tr>
                  <td><input type="number" min="0" value={form.qt_quarto} onChange={(e) => s('qt_quarto', e.target.value)} /></td>
                  <td><input type="number" min="0" value={form.qt_quarto_suite} onChange={(e) => s('qt_quarto_suite', e.target.value)} /></td>
                  <td><input type="number" min="0" value={form.qt_cozinha} onChange={(e) => s('qt_cozinha', e.target.value)} /></td>
                  <td><input type="number" min="0" value={form.qt_area_servico} onChange={(e) => s('qt_area_servico', e.target.value)} /></td>
                  <td><input type="number" min="0" value={form.qt_banheiro} onChange={(e) => s('qt_banheiro', e.target.value)} /></td>
                  <td><input type="number" min="0" value={form.qt_sala} onChange={(e) => s('qt_sala', e.target.value)} /></td>
                  <td><input type="number" min="0" value={form.qt_vagas_garagem} onChange={(e) => s('qt_vagas_garagem', e.target.value)} /></td>
                </tr>
              </tbody>
            </table>

            <table>
              <tbody>
                <tr>
                  <th colSpan={5}>Avaliação das Condições do Imóvel</th>
                </tr>
                <tr>
                  <th style={{ width: '28%' }}>Item Avaliado</th>
                  <th style={{ width: '7%' }}>Sim</th>
                  <th style={{ width: '7%' }}>Não</th>
                  <th style={{ width: '7%' }}>N/A</th>
                  <th style={{ width: '51%' }}>Observações</th>
                </tr>
                {CONDICOES.map(({ key, label }) => (
                  <tr key={key}>
                    <td>{label}</td>
                    <td style={{ textAlign: 'center' }}>
                      <input type="checkbox" checked={form[`cond_${key}`] === 'sim'} onChange={() => setCond(key, 'sim')} />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <input type="checkbox" checked={form[`cond_${key}`] === 'nao'} onChange={() => setCond(key, 'nao')} />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <input type="checkbox" checked={form[`cond_${key}`] === 'na'} onChange={() => setCond(key, 'na')} />
                    </td>
                    <td>
                      <input type="text" className="obs-field" value={form[`obs_${key}`] || ''} onChange={(e) => setObs(key, e.target.value)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <table className="footer-table">
              <tbody>
                <tr>
                  <td style={{ width: '100%' }}>
                    <span className="label">Data:</span>
                    <input type="text" value={form.data_laudo} onChange={(e) => s('data_laudo', e.target.value)} style={{ width: '250px' }} />
                  </td>
                </tr>
              </tbody>
            </table>

            <table className="footer-table" style={{ marginTop: '20px' }}>
              <tbody>
                <tr>
                  <td style={{ width: '50%' }}>
                    <div className="signature-line">Locador(a)</div>
                  </td>
                  <td style={{ width: '50%' }}>
                    <div className="signature-line">Representante da Empresa</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
