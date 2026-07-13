import { useMemo } from 'react'
import { useAuthStore } from '@/store/auth.store'
import { ROLE_CAPABILITIES } from './capabilities'
import type { Capabilities } from '@/types'

const NO_CAPABILITIES: Capabilities = Object.fromEntries(
  Object.keys(ROLE_CAPABILITIES.client).map((k) => [k, false])
) as unknown as Capabilities

export function usePermissions(): Capabilities {
  const role = useAuthStore((s) => s.user?.role)

  return useMemo(() => {
    if (!role) return NO_CAPABILITIES
    return ROLE_CAPABILITIES[role]
  }, [role])
}
