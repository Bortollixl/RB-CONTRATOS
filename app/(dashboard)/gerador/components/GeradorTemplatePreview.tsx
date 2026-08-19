'use client'

export default function GeradorTemplatePreview({ html, tipo }: { html: string | null; tipo: string }) {
  const titulo = tipo === 'contrato' ? 'Contrato de Locação' : tipo === 'termo_encerramento' ? 'Termo de Encerramento e Quitação' : 'Termo de Responsabilidade'

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-10">
      <div className="bg-verde px-7 py-5 flex items-center gap-3">
        <span className="text-verde-brilho text-lg">📄</span>
        <h2 className="text-white font-semibold">Preview do Documento</h2>
      </div>
      <div className="p-2">
        {html ? (
          <iframe
            srcDoc={html}
            className="w-full h-[800px] rounded-xl border border-gray-100"
            title={`Preview ${titulo}`}
          />
        ) : (
          <div className="h-[800px] flex flex-col items-center justify-center text-gray-400">
            <span className="text-6xl mb-4 opacity-20">📄</span>
            <p className="text-sm font-medium">Nenhum preview disponível</p>
            <p className="text-xs mt-1">Preencha o formulário e clique em "Gerar Preview" para visualizar o documento.</p>
          </div>
        )}
      </div>
    </div>
  )
}
