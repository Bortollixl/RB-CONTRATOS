export type GeradorState = { selected?: string; docs?: string[]; categoria?: string }

const STORAGE_KEY = 'gerador-state'

export function loadGeradorState(): GeradorState | null {
  if (typeof window === 'undefined') return null
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved ? JSON.parse(saved) : null
}

export function saveGeradorState(selected: string, docs: string[], categoria: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ selected, docs, categoria }))
}