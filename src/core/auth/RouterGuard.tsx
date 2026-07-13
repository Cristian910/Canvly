import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'
import type { UserRole } from '@/types'
import type { ReactNode } from 'react'

interface RouterGuardProps {
  requiredRole: UserRole
  children: ReactNode
}

export function RouterGuard({ requiredRole, children }: RouterGuardProps) {
  const { user, isLoading } = useAuthStore()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center" aria-live="polite">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (user.role !== requiredRole) {
    const redirectPath = user.role === 'agent' ? '/app/dashboard' : '/portal/projects'
    return <Navigate to={redirectPath} replace />
  }

  return <>{children}</>
}
