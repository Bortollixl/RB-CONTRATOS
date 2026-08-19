import type { Metadata } from 'next'
import './globals.css'
export const metadata: Metadata = { title: 'RB Contratos', description: 'Sistema de Gestão de Contratos de Locação' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>
}
