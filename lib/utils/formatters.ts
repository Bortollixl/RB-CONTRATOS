export const formatMoney = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const formatDate = (d: string) => { if (!d) return ''; const [y,m,day] = d.split('-'); return `${day}/${m}/${y}` }
export const formatDateExt = (d: string) => {
  if (!d) return ''
  const months = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
  const dt = new Date(d + 'T00:00:00')
  return `${dt.getDate()} de ${months[dt.getMonth()]} de ${dt.getFullYear()}`
}
export const valorPorExtenso = (v: number): string => {
  const m: Record<number,string> = {
    100:'cem reais',200:'duzentos reais',300:'trezentos reais',400:'quatrocentos reais',
    500:'quinhentos reais',600:'seiscentos reais',700:'setecentos reais',800:'oitocentos reais',
    900:'novecentos reais',1000:'um mil reais',1200:'um mil e duzentos reais',
    1500:'um mil e quinhentos reais',2000:'dois mil reais',2500:'dois mil e quinhentos reais',
    3000:'três mil reais',4000:'quatro mil reais',5000:'cinco mil reais',
  }
  return m[v] ?? `${v.toLocaleString('pt-BR',{minimumFractionDigits:2})} reais`
}
export const formatCPF = (v: string) => v.replace(/\D/g,'').slice(0,11).replace(/(\d{3})(\d{3})(\d{3})(\d{2})/,'$1.$2.$3-$4')
export const formatCNPJ = (v: string) => v.replace(/\D/g,'').slice(0,14).replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,'$1.$2.$3/$4-$5')
export const formatRG = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 5) return d.slice(0, 2) + '.' + d.slice(2)
  if (d.length <= 8) return d.slice(0, 2) + '.' + d.slice(2, 5) + '.' + d.slice(5)
  return d.slice(0, 2) + '.' + d.slice(2, 5) + '.' + d.slice(5) + '-' + d.slice(8)
}
export const formatDocumento = (v: string | null | undefined): string => {
  if (!v) return ''
  const d = v.replace(/\D/g,'')
  if (d.length <= 11) return formatCPF(d)
  return formatCNPJ(d)
}
export const formatCEP = (v: string) => v.replace(/\D/g,'').slice(0,8).replace(/(\d{5})(\d{3})/,'$1-$2')
export const formatTelefone = (v: string) => {
  const d = v.replace(/\D/g,'').slice(0,11)
  return d.length <= 10 ? d.replace(/(\d{2})(\d{4})(\d{4})/,'($1) $2-$3') : d.replace(/(\d{2})(\d{5})(\d{4})/,'($1) $2-$3')
}
