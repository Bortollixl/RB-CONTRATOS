'use client'
import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/types/database.types'
import {
  hasPermission,
  canGenerateDocuments,
  canApproveContracts,
  canCreateContracts,
  canSignDocuments,
  canSendDocuments,
  isJosinei,
  isFernanda,
  type Perfil,
} from '@/lib/permissions/constants'

const JOSINEI_EMAIL = 'josinei.moraes@slb-resinagem.com.br'
const FERNANDA_EMAIL = 'fernanda.costa@resinasbrasil.com.br'

type Profile = Database['public']['Tables']['profiles']['Row']

export function usePermissions() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [userEmail, setUserEmail] = useState<string | null>(null)

  const fetchProfile = useCallback(async () => {
    try {
      const sb = createClient()
      const { data: { user } } = await sb.auth.getUser()
      if (!user) {
        setProfile(null)
        setUserEmail(null)
        setLoading(false)
        return
      }

      setUserEmail(user.email ?? null)

      try {
        const { data, error } = await sb
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (error || !data) {
          setProfile(null)
        } else {
          setProfile(data as Profile)
        }
      } catch {
        setProfile(null)
      }
    } catch {
      setProfile(null)
      setUserEmail(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  const perfil = profile?.perfil as Perfil | undefined

  const can = useCallback((permission: string): boolean => {
    if (!perfil) return false
    return hasPermission(perfil, permission)
  }, [perfil])

  const isJosineiUser = isJosinei(profile) || userEmail === JOSINEI_EMAIL
  const isFernandaUser = isFernanda(profile) || userEmail === FERNANDA_EMAIL
  const isGabrielUser = userEmail === 'gabriel.silva@resinasbrasil.com.br'

  return {
    profile,
    perfil,
    loading,
    can,
    canGenerateDocuments: canGenerateDocuments(perfil ?? 'solicitante') || isFernandaUser || isGabrielUser,
    canApproveContracts: canApproveContracts(perfil ?? 'solicitante') || isFernandaUser || isGabrielUser,
    canCreateContracts: canCreateContracts(perfil ?? 'solicitante') || isGabrielUser,
    canSignDocuments: canSignDocuments(perfil ?? 'solicitante') || isGabrielUser,
    canSendDocuments: canSendDocuments(perfil ?? 'solicitante') || isGabrielUser,
    isJosinei: isJosineiUser,
    isFernanda: isFernandaUser,
    isGabriel: isGabrielUser,
    refetch: fetchProfile,
  }
}
