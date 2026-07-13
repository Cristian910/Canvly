import type { ReactNode } from 'react'
import { usePermissions } from './usePermissions'
import type { Capabilities } from '@/types'

interface PermissionGuardProps {
  capability: keyof Capabilities
  fallback?: ReactNode
  children: ReactNode
}

export function PermissionGuard({ capability, fallback = null, children }: PermissionGuardProps) {
  const permissions = usePermissions()
  return permissions[capability] ? <>{children}</> : <>{fallback}</>
}
