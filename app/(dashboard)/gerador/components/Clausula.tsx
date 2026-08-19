'use client'

export default function Clausula({ tipo }: { tipo: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Cláusulas Adicionais</h3>
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Cláusula 1 - Descrição</label>
            <textarea name="clausula_1" data-gerador-field="clausula_1" rows={3} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition resize-none" placeholder="Descreva a cláusula adicional..." />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Cláusula 2 - Descrição</label>
            <textarea name="clausula_2" data-gerador-field="clausula_2" rows={3} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition resize-none" placeholder="Descreva a cláusula adicional..." />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Cláusula 3 - Descrição</label>
            <textarea name="clausula_3" data-gerador-field="clausula_3" rows={3} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition resize-none" placeholder="Descreva a cláusula adicional..." />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-6">
        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Observações</h3>
        <div className="flex flex-col gap-1.5">
          <textarea name="observacoes" data-gerador-field="observacoes" rows={4} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition resize-none" placeholder="Observações gerais sobre o documento..." />
        </div>
      </div>
    </div>
  )
}
