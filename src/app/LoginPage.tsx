import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/auth.store'
import { MOCK_AGENT, MOCK_CLIENT_USER } from '@/mocks/data'
import { useLocale } from '@/core/i18n/useLocale'

export function LoginPage() {
  const { setUser } = useAuthStore()
  const navigate = useNavigate()
  const { locale, changeLocale } = useLocale()
  const isEn = locale === 'en'

  const loginAs = (role: 'agent' | 'client') => {
    const user = role === 'agent' ? MOCK_AGENT : MOCK_CLIENT_USER
    setUser(user, 'mock-token')
    navigate(role === 'agent' ? '/app/dashboard' : '/portal/projects')
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <div className="mb-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg mb-4">
            <svg className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1 1 .03 2.798-1.4 2.798H4.198c-1.43 0-2.4-1.798-1.4-2.798L4.5 15.3" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Canvly</h1>
          <p className="mt-1 text-sm text-gray-500">Creative Project Studio</p>
        </div>

        {/* Language selector */}
        <div className="mb-6 flex justify-center gap-2">
          {(['es', 'en'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => changeLocale(lang)}
              aria-pressed={locale === lang}
              className={`
                rounded-lg px-4 py-1.5 text-sm font-medium transition-colors
                focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
                ${locale === lang ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
              `}
            >
              {lang === 'es' ? '🇦🇷 Español' : '🇺🇸 English'}
            </button>
          ))}
        </div>

        {/* Role selector */}
        <div className="space-y-3">
          <p className="text-center text-xs font-medium uppercase tracking-wider text-gray-400">
            {isEn ? 'Log in as' : 'Acceder como'}
          </p>

          <button
            onClick={() => loginAs('agent')}
            className="
              group w-full rounded-xl border border-gray-200 bg-white p-4 text-left
              shadow-sm transition-all hover:border-indigo-300 hover:shadow-md
              focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
            "
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-50 group-hover:bg-indigo-100 transition-colors">
                <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-900">Sofía Herrera</p>
                <p className="text-sm text-gray-500">{isEn ? 'Agent · Full view' : 'Agente · Vista completa'}</p>
              </div>
              <svg className="ml-auto h-5 w-5 text-gray-300 group-hover:text-indigo-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>

          <button
            onClick={() => loginAs('client')}
            className="
              group w-full rounded-xl border border-gray-200 bg-white p-4 text-left
              shadow-sm transition-all hover:border-purple-300 hover:shadow-md
              focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500
            "
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-purple-50 group-hover:bg-purple-100 transition-colors">
                <svg className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-900">Valentina Pérez</p>
                <p className="text-sm text-gray-500">{isEn ? 'Client · Simplified view' : 'Cliente · Vista simplificada'}</p>
              </div>
              <svg className="ml-auto h-5 w-5 text-gray-300 group-hover:text-purple-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          {isEn ? 'Demo — no real backend' : 'Demo — sin backend real'}
        </p>
      </motion.div>
    </div>
  )
}
