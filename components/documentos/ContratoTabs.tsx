'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function ContratoTabs({ contratoId }: { contratoId: string }) {
  const pathname = usePathname()
  const base = `/contratos/${contratoId}`
  const tabs = [
    { href: base, label: 'Resumo', key: 'resumo' },
    { href: `${base}/documentos`, label: 'Documentos', key: 'documentos' },
  ]
  return (
    <div className="border-b border-gray-200 mb-8 no-print">
      <div className="flex gap-1 bg-white rounded-xl shadow-sm p-1.5 border border-gray-100">
        {tabs.map((t) => {
          const active = pathname === t.href || (t.key === 'documentos' && pathname.startsWith(`${base}/documentos`))
          return (
            <Link
              key={t.key}
              href={t.href}
              className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-all ${
                active
                  ? 'bg-verde text-white shadow'
                  : 'text-gray-600 hover:text-verde hover:bg-verde-suave'
              }`}
            >
              {t.label}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
