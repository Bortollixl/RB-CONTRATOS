'use client'

type Mapping = {
  templateVariable: string
  dataSource: string
  fieldPath: string
  label: string
  required: boolean
  defaultValue?: string
}

export function TemplatePreview({ mappings }: { mappings: Mapping[] }) {
  const grouped = new Map<string, Mapping[]>()
  for (const m of mappings) {
    const key = m.dataSource || 'outros'
    const arr = grouped.get(key) || []
    arr.push(m)
    grouped.set(key, arr)
  }

  const total = mappings.length
  const mapped = mappings.filter(m => m.fieldPath).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-700">Mapeamentos Configurados</h3>
          <p className="text-xs text-gray-400 mt-1">{mapped} de {total} variáveis mapeadas.</p>
        </div>
      </div>

      {grouped.size === 0 && (
        <div className="border border-gray-200 rounded-xl p-6 text-center">
          <p className="text-xs text-gray-400">Nenhum mapeamento configurado ainda. Vá para a aba Variáveis para mapear.</p>
        </div>
      )}

      {Array.from(grouped.entries()).map(([source, items]) => (
        <div key={source} className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{source}</p>
          </div>
          <div className="divide-y divide-gray-100">
            {items.map((m, idx) => (
              <div key={idx} className="px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-sm font-mono text-gray-700 truncate">{`{{${m.templateVariable}}}`}</span>
                  <span className="text-xs text-gray-400">→</span>
                  <span className="text-sm text-gray-600 truncate">{m.dataSource}.{m.fieldPath || '?'}</span>
                </div>
                <span className="text-xs text-gray-400 truncate max-w-[200px]">{m.label || '—'}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
