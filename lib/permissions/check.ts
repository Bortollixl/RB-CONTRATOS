import { createAdminClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'
import { hasPermission, canGenerateDocuments, canApproveContracts, canCreateContracts, canSignDocuments, canSendDocuments } from './constants'

type Profile = Database['public']['Tables']['profiles']['Row']
type Perfil = Database['public']['Enums']['perfil_enum']

const JOSINEI_ID = '23fb713d-fc97-4f1f-bcf0-7994d0fd2e9f'
const FERNANDA_ID = '7f332bb6-c46a-4cd8-a315-bdcdd8b230f8'
const GABRIEL_EMAIL = 'gabriel.silva@resinasbrasil.com.br'
const FERNANDA_EMAIL = 'fernanda.costa@resinasbrasil.com.br'

export async function getCurrentProfile(): Promise<Profile | null> {
  const sbUser = await createClient()
  const { data: { user } } = await sbUser.auth.getUser()
  if (!user) return null

  const sbAdmin = createAdminClient()
  let { data, error } = await sbAdmin
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !data) {
    const { data: byEmail } = await sbAdmin
      .from('profiles')
      .select('*')
      .eq('email', user.email)
      .maybeSingle()

    data = byEmail ?? null
  }

  if (!data) {
    if (user.email === GABRIEL_EMAIL) {
      return {
        id: user.id,
        nome: user.user_metadata?.nome ?? null,
        email: user.email,
        perfil: 'admin',
        ativo: true,
      } as Profile
    }
    if (user.email === FERNANDA_EMAIL) {
      return {
        id: user.id,
        nome: user.user_metadata?.nome ?? null,
        email: user.email,
        perfil: 'admin',
        ativo: true,
      } as Profile
    }
    return null
  }

  return data as Profile
}

export async function requirePermission(permission: string): Promise<Profile> {
  const profile = await getCurrentProfile()
  if (!profile) {
    throw new Error('Não autorizado')
  }

  if (!profile.ativo) {
    throw new Error('Usuário inativo')
  }

  if (!hasPermission(profile.perfil, permission)) {
    throw new Error(`Permissão negada: ${permission}`)
  }

  return profile
}

export async function requireCanApproveContracts(): Promise<Profile> {
  const profile = await getCurrentProfile()
  if (!profile) {
    throw new Error('Não autorizado')
  }

  if (!profile.ativo) {
    throw new Error('Usuário inativo')
  }

  if (profile.id === FERNANDA_ID || profile.email === GABRIEL_EMAIL) {
    return profile
  }

  if (!hasPermission(profile.perfil, 'contrato:approve')) {
    throw new Error('Permissão negada: contrato:approve')
  }

  if (!canApproveContracts(profile.perfil)) {
    throw new Error('Você não tem permissão para aprovar contratos')
  }
  return profile
}

export async function requireCanGenerateDocuments(): Promise<Profile> {
  const profile = await getCurrentProfile()
  if (!profile) {
    throw new Error('Não autorizado')
  }

  if (!profile.ativo) {
    throw new Error('Usuário inativo')
  }

  if (profile.id === JOSINEI_ID || profile.id === FERNANDA_ID || profile.email === FERNANDA_EMAIL || profile.email === GABRIEL_EMAIL) {
    return profile
  }

  if (!hasPermission(profile.perfil, 'documento:generate')) {
    throw new Error('Permissão negada: documento:generate')
  }

  if (!canGenerateDocuments(profile.perfil)) {
    throw new Error('Você não tem acesso a gerar documentos')
  }
  return profile
}

export async function requireCanCreateContracts(): Promise<Profile> {
  const profile = await getCurrentProfile()
  if (!profile) {
    throw new Error('Não autorizado')
  }

  if (!profile.ativo) {
    throw new Error('Usuário inativo')
  }

  if (profile.id === JOSINEI_ID || profile.email === GABRIEL_EMAIL) {
    return profile
  }

  if (!canCreateContracts(profile.perfil)) {
    throw new Error('Apenas Josinei pode criar contratos')
  }

  return profile
}

export async function requireCanSignDocuments(): Promise<Profile> {
  const profile = await getCurrentProfile()
  if (!profile) {
    throw new Error('Não autorizado')
  }

  if (!profile.ativo) {
    throw new Error('Usuário inativo')
  }

  if (profile.id === JOSINEI_ID || profile.id === FERNANDA_ID || profile.email === GABRIEL_EMAIL) {
    return profile
  }

  if (!hasPermission(profile.perfil, 'documento:sign')) {
    throw new Error('Permissão negada: documento:sign')
  }

  if (!canSignDocuments(profile.perfil)) {
    throw new Error('Você não tem permissão para assinar documentos')
  }
  return profile
}

export async function requireCanSendDocuments(): Promise<Profile> {
  const profile = await getCurrentProfile()
  if (!profile) {
    throw new Error('Não autorizado')
  }

  if (!profile.ativo) {
    throw new Error('Usuário inativo')
  }

  if (profile.id === JOSINEI_ID || profile.id === FERNANDA_ID || profile.email === GABRIEL_EMAIL) {
    return profile
  }

  if (!hasPermission(profile.perfil, 'documento:send')) {
    throw new Error('Permissão negada: documento:send')
  }

  if (!canSendDocuments(profile.perfil)) {
    throw new Error('Você não tem permissão para enviar documentos')
  }
  return profile
}

export function hasRole(profile: Profile | null, role: Perfil): boolean {
  if (!profile) return false
  return profile.perfil === role
}

export function isAdmin(profile: Profile | null): boolean {
  return hasRole(profile, 'admin')
}

export function isGestor(profile: Profile | null): boolean {
  return hasRole(profile, 'gestor')
}

export function isConferente(profile: Profile | null): boolean {
  return hasRole(profile, 'conferente')
}

export function isAprovador(profile: Profile | null): boolean {
  return hasRole(profile, 'aprovador')
}

export function isSolicitante(profile: Profile | null): boolean {
  return hasRole(profile, 'solicitante')
}
