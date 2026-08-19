'use client'

export default function Assinaturas({ tipo }: { tipo: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Dados de Assinatura</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Cidade</label>
            <input name="assinatura_cidade" data-gerador-field="assinatura_cidade" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition" placeholder="Cidade da assinatura" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Data</label>
            <input name="assinatura_data" data-gerador-field="assinatura_data" type="date" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition" />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-6">
        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Assinatura Eletrônica</h3>
        <div className="bg-gray-50 rounded-xl border border-gray-100 p-6">
          <p className="text-sm text-gray-600 mb-4">As partes concordam que a assinatura deste documento poderá ser realizada por meio físico e/ou eletrônico, na presença de duas testemunhas, que assegure a identificação dos envolvidos, bem como a integridade e confidencialidade do documento, nos termos da legislação aplicável.</p>
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center">
              <div className="border-t border-gray-300 pt-2 mt-8">
                <p className="text-sm font-semibold text-gray-900">LOCADOR</p>
                <p className="text-xs text-gray-500">Assinatura</p>
              </div>
            </div>
            <div className="text-center">
              <div className="border-t border-gray-300 pt-2 mt-8">
                <p className="text-sm font-semibold text-gray-900">LOCATÁRIA</p>
                <p className="text-xs text-gray-500">Assinatura</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
