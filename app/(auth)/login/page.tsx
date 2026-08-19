'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Lock, Mail } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setErro('')
    const { error } = await (createClient() as any).auth.signInWithPassword({ email, password: senha })
    if (error) { setErro('Email ou senha incorretos.'); setLoading(false) }
    else router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-verde flex">
      <div className="hidden lg:flex flex-1 flex-col justify-between p-16">
        <div>
          <div className="font-serif text-5xl text-white leading-tight">RB<br/>Contratos</div>
          <div className="text-verde-brilho text-sm font-semibold tracking-[3px] uppercase mt-2">Sistema de Locação</div>
        </div>
        <div>
          <p className="text-white/60 text-4xl font-serif leading-tight italic">"Gerencie seus contratos<br/>com eficiência e segurança."</p>
          <div className="mt-10 flex flex-col gap-4">
            {['Contratos digitais completos','Laudo de Vistoria integrado','Gerador de PDF automático','Alertas de vencimento'].map(f => (
              <div key={f} className="flex items-center gap-3 text-white/70 text-sm">
                <div className="w-5 h-5 rounded-full bg-verde-brilho/20 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-verde-brilho"/></div>
                {f}
              </div>
            ))}
          </div>
        </div>
        <p className="text-white/30 text-xs">© 2025 Grupo RB — Todos os direitos reservados</p>
      </div>
      <div className="w-full lg:w-[480px] bg-white flex items-center justify-center p-10">
        <div className="w-full max-w-sm">
          <div className="mb-10">
            <h2 className="font-serif text-3xl text-gray-900">Bem-vindo de volta</h2>
            <p className="text-sm text-gray-400 mt-2">Entre com suas credenciais para continuar</p>
          </div>
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">E-mail</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="seu@email.com"
                  className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition"/>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Senha</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input type="password" value={senha} onChange={e => setSenha(e.target.value)} required placeholder="••••••••"
                  className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition"/>
              </div>
            </div>
            {erro && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">{erro}</div>}
            <button type="submit" disabled={loading}
              className="w-full bg-verde text-white py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-verde-medio transition disabled:opacity-60">
              {loading && <Loader2 size={16} className="animate-spin"/>}
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
