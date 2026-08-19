import type { Database } from '@/types/database.types'

export type Perfil = Database['public']['Enums']['perfil_enum']

export interface Profile {
  id: string
  nome: string | null
  email: string | null
  perfil: Perfil
  ativo: boolean
}

export const PERMISSIONS: Record<Perfil, string[]> = {
  admin: [
    'contrato:create',
    'contrato:read',
    'contrato:update',
    'contrato:delete',
    'contrato:approve',
    'contrato:reject',
    'documento:create',
    'documento:read',
    'documento:update',
    'documento:delete',
    'documento:generate',
    'documento:sign',
    'documento:send',
    'locador:manage',
    'imovel:manage',
    'morador:manage',
    'pagamento:manage',
    'template:manage',
    'laudo:manage',
    'notification:read',
    'notification:manage',
    'user:manage',
  ],
  gestor: [
    'contrato:create',
    'contrato:read',
    'contrato:update',
    'contrato:approve',
    'contrato:reject',
    'documento:create',
    'documento:read',
    'documento:update',
    'documento:generate',
    'documento:send',
    'locador:read',
    'imovel:read',
    'morador:read',
    'pagamento:read',
    'template:read',
    'laudo:read',
    'notification:read',
  ],
  conferente: [
    'contrato:read',
    'contrato:approve',
    'contrato:reject',
    'documento:read',
    'documento:generate',
    'notification:read',
  ],
  aprovador: [
    'contrato:read',
    'contrato:approve',
    'documento:read',
    'documento:generate',
    'notification:read',
  ],
  solicitante: [
    'contrato:read',
    'documento:read',
    'notification:read',
  ],
}

export function hasPermission(perfil: Perfil, permission: string): boolean {
  return PERMISSIONS[perfil]?.includes(permission) ?? false
}

export function canGenerateDocuments(perfil: Perfil): boolean {
  return hasPermission(perfil, 'documento:generate')
}

export function canApproveContracts(perfil: Perfil): boolean {
  return hasPermission(perfil, 'contrato:approve')
}

export function canCreateContracts(perfil: Perfil): boolean {
  return hasPermission(perfil, 'contrato:create')
}

export function canSignDocuments(perfil: Perfil): boolean {
  return hasPermission(perfil, 'documento:sign')
}

export function canSendDocuments(perfil: Perfil): boolean {
  return hasPermission(perfil, 'documento:send')
}

const JOSINEI_ID = '12ce0505-7d24-489c-b35f-fdd6ca9436c0'
const FERNANDA_ID = '7f332bb6-c46a-4cd8-a315-bdcdd8b230f8'

const GABRIEL_EMAIL = 'gabriel.silva@resinasbrasil.com.br'

export function isJosinei(profile: Profile | null): boolean {
  return profile?.id === JOSINEI_ID
}

export function isFernanda(profile: Profile | null): boolean {
  return profile?.id === FERNANDA_ID
}

export function isGabriel(userEmail: string | null | undefined): boolean {
  return userEmail === GABRIEL_EMAIL
}
