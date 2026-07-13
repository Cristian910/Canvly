import { Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'

export function ClientLayout() {
  const { user, clearUser } = useAuthStore()
  const navigate = useNavigate()
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const handleLogout = () => {
    clearUser()
    navigate('/login')
  }

  return (
    <div className="min-h-dvh bg-gray-50">
      {/* Minimal top bar — clients don't need a dense sidebar */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-600">
              <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5" />
              </svg>
            </div>
            <span className="truncate font-bold text-gray-900">Canvly</span>
          </div>

          <div className="flex flex-shrink-0 items-center gap-2 sm:gap-4">
            <div className="hidden text-right sm:block">
              <p className="max-w-[160px] truncate text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-400">{isEn ? 'Client portal' : 'Portal de cliente'}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
            >
              {isEn ? 'Log out' : 'Salir'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
