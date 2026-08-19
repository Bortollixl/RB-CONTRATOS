'use client'

export default function Testemunhas({ tipo }: { tipo: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Dados das Testemunhas</h3>
        <div className="space-y-6">
          <div className="bg-gray-50 rounded-xl border border-gray-100 p-5">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Testemunha 1</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Nome Completo</label>
                <input name="testemunha1_nome" data-gerador-field="testemunha1_nome" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white" placeholder="Nome da testemunha" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">CPF</label>
                <input name="testemunha1_cpf" data-gerador-field="testemunha1_cpf" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white" placeholder="000.000.000-00" />
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl border border-gray-100 p-5">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Testemunha 2</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Nome Completo</label>
                <input name="testemunha2_nome" data-gerador-field="testemunha2_nome" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white" placeholder="Nome da testemunha" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">CPF</label>
                <input name="testemunha2_cpf" data-gerador-field="testemunha2_cpf" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white" placeholder="000.000.000-00" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-6">
        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Informações Adicionais</h3>
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Informações Complementares</label>
          <textarea name="testemunhas_info" data-gerador-field="testemunhas_info" rows={3} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition resize-none" placeholder="Informações adicionais sobre as testemunhas..." />
        </div>
      </div>
    </div>
  )
}
