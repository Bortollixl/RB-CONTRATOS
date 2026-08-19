'use client'
import { useState } from 'react'
import { formatCPF, formatCNPJ, formatRG, formatCEP, formatTelefone, formatDocumento } from '@/lib/utils/formatters'
import { useMunicipios } from '@/hooks'

export const ic = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"
const ufs = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO']

export const errCls = (error?: string) => error ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : ''
export const InputText = ({ value, onChange, label, className = '', error, ...p }: any) => {
  return (<div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{label}</label>
    <input {...p} value={value || ''} onChange={e => onChange(e.target.value)} className={`${ic} ${errCls(error)}`}/>
    {error && <span className="text-[11px] text-red-500">{error}</span>}
  </div>)
}
export const InputCep = ({ value, onChange, label, className, error }: any) => {
  const formatted = formatCEP(value || '')
  const set = (v: string) => onChange(v.replace(/\D/g, ''))
  return (<div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{label}</label>
    <input value={formatted} onChange={e => set(e.target.value)} className={`${ic} ${errCls(error)}`}/>
    {error && <span className="text-[11px] text-red-500">{error}</span>}
  </div>)
}
export const InputRG = ({ value, onChange, label, className, error }: any) => {
  const formatted = formatRG(value || '')
  const set = (v: string) => onChange(v.replace(/\D/g, ''))
  return (<div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{label}</label>
    <input value={formatted} onChange={e => set(e.target.value)} className={`${ic} ${errCls(error)}`}/>
    {error && <span className="text-[11px] text-red-500">{error}</span>}
  </div>)
}
export const InputCpfCnpj = ({ value, onChange, label, className, error }: any) => {
  const formatted = formatDocumento(value || '')
  const set = (v: string) => onChange(v.replace(/\D/g, ''))
  return (<div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{label}</label>
    <input value={formatted} onChange={e => set(e.target.value)} className={`${ic} ${errCls(error)}`}/>
    {error && <span className="text-[11px] text-red-500">{error}</span>}
  </div>)
}
export const InputFone = ({ value, onChange, label, className, error }: any) => {
  const formatted = formatTelefone(value || '')
  const set = (v: string) => onChange(v.replace(/\D/g, ''))
  return (<div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{label}</label>
    <input value={formatted} onChange={e => set(e.target.value)} className={`${ic} ${errCls(error)}`}/>
    {error && <span className="text-[11px] text-red-500">{error}</span>}
  </div>)
}
export const InputNum = ({ value, onChange, label, error, ...p }: any) => {
  return (<div className="flex flex-col gap-1.5">
    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{label}</label>
    <input type="number" {...p} value={value || ''} onChange={e => onChange(e.target.value)} className={`${ic} ${errCls(error)}`}/>
    {error && <span className="text-[11px] text-red-500">{error}</span>}
  </div>)
}
export const UFS = ufs
export const Sec = ({ title, icon, children }: any) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    <div className="bg-verde px-7 py-5 flex items-center gap-3"><span className="text-xl">{icon}</span><h3 className="text-white font-semibold text-[15px]">{title}</h3></div>
    <div className="p-7">{children}</div>
  </div>
)

export const MunicipioInput = ({ value, onChange, uf, label, className = '', error, disabled }: any) => {
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  const { municipios } = useMunicipios(term)
  const sugestoes = (municipios || []).filter(m => !uf || m.uf === uf).slice(0, 8)
  const selecionar = (m: any) => { onChange(m.nome); setOpen(false); setTerm('') }
  return (<div className={`flex flex-col gap-1.5 ${className} relative`}>
    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{label}</label>
    <input
      value={value || ''}
      disabled={disabled}
      onChange={e => { onChange(e.target.value); setTerm(e.target.value); setOpen(true) }}
      onFocus={() => setOpen(true)}
      onBlur={() => setTimeout(() => setOpen(false), 150)}
      className={`${ic} ${error ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : ''} ${disabled ? 'bg-gray-50 text-gray-400' : ''}`}
      placeholder="Digite ou selecione um município"
      autoComplete="off"
    />
    {open && !disabled && sugestoes.length > 0 && (
      <ul className="absolute z-20 top-full mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-56 overflow-auto">
        {sugestoes.map(m => (
          <li key={m.id} onMouseDown={() => selecionar(m)} className="px-3.5 py-2 text-sm hover:bg-verde/10 cursor-pointer">
            {m.nome} <span className="text-gray-400">/ {m.uf}</span>
          </li>
        ))}
      </ul>
    )}
    {error && <span className="text-[11px] text-red-500">{error}</span>}
  </div>)
}
