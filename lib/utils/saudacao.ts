export function getSaudacao(): string {
  const hora = new Date().getHours()
  if (hora >= 5 && hora < 12) return 'Bom dia'
  if (hora >= 12 && hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

export function getNomeFromEmail(email: string): string {
  const nome = email.split('@')[0]
  return nome
    .split('.')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function getIniciais(nome: string): string {
  const parts = nome.split(' ')
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase()
}
