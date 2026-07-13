import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useLocale } from '@/core/i18n/useLocale'
import { useAuthStore } from '@/store/auth.store'
import { MOCK_AGENT, MOCK_CLIENT_USER } from '@/mocks/data'

const FEATURES = [
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
      </svg>
    ),
    title: 'Timeline interactivo',
    titleEn: 'Interactive Timeline',
    desc: 'Arrastrá fases para moverlas en el tiempo. El sistema detecta conflictos y propaga los cambios en cascada automáticamente.',
    descEn: 'Drag phases to reschedule. The system detects conflicts and propagates changes in cascade automatically.',
    color: 'bg-indigo-50 text-indigo-600',
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
      </svg>
    ),
    title: 'Feedback visual posicionado',
    titleEn: 'Pinned Visual Feedback',
    desc: 'Los clientes anclan comentarios directamente sobre la imagen entregada. Sin ambigüedad, sin emails de ida y vuelta.',
    descEn: 'Clients pin comments directly on the delivered image. No ambiguity, no back-and-forth emails.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
    title: 'Portal del cliente',
    titleEn: 'Client Portal',
    desc: 'Una interfaz minimalista para que el cliente vea su progreso, apruebe entregas y deje feedback. Sin la complejidad del panel de agente.',
    descEn: 'A minimal interface for clients to track progress, approve deliveries and leave feedback. No agency dashboard complexity.',
    color: 'bg-sky-50 text-sky-600',
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
      </svg>
    ),
    title: 'Plantillas de proyecto',
    titleEn: 'Project Templates',
    desc: 'Guardá tu flujo de trabajo y aplicalo a nuevos proyectos en segundos. Branding, web, social — listos para usar.',
    descEn: 'Save your workflow and apply it to new projects in seconds. Branding, web, social — ready to use.',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
      </svg>
    ),
    title: 'Facturación integrada',
    titleEn: 'Built-in Billing',
    desc: 'Creá y gestioná facturas por proyecto. Controlá qué cobré, qué está pendiente y qué venció, todo en un mismo lugar.',
    descEn: 'Create and manage invoices per project. Track what\'s collected, pending and overdue — all in one place.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
      </svg>
    ),
    title: 'Integraciones',
    titleEn: 'Integrations',
    desc: 'Conectá con Slack para notificaciones automáticas, Figma para embeds en vivo, y Zapier para automatizar cualquier cosa.',
    descEn: 'Connect with Slack for automatic notifications, Figma for live embeds, and Zapier to automate anything.',
    color: 'bg-rose-50 text-rose-600',
  },
]

const FLOW_STEPS = [
  { n: '01', label: 'Creás el proyecto', labelEn: 'Create the project', desc: 'Nombre, cliente, presupuesto y fechas. Elegís una plantilla y las fases se generan solas.', descEn: 'Name, client, budget, dates. Pick a template and phases generate automatically.' },
  { n: '02', label: 'Definís el timeline', labelEn: 'Define the timeline', desc: 'Arrastrá y redimensioná cada fase. El sistema ajusta automáticamente si hay conflictos.', descEn: 'Drag and resize each phase. The system auto-adjusts if there are conflicts.' },
  { n: '03', label: 'Subís entregas', labelEn: 'Upload deliveries', desc: 'Cada entrega queda asociada a una fase. El cliente recibe acceso al portal.', descEn: 'Each delivery is linked to a phase. The client gets access to the portal.' },
  { n: '04', label: 'El cliente aprueba', labelEn: 'Client approves', desc: 'Ve una interfaz simple: progreso, entregas y un canvas para anotar cambios posicionados.', descEn: 'They see a simple interface: progress, deliveries and a canvas to pin positioned feedback.' },
]

export function LandingPage() {
  const navigate = useNavigate()
  const { locale, changeLocale } = useLocale()
  const { setUser } = useAuthStore()
  const isEn = locale === 'en'

  const loginAs = (role: 'agent' | 'client') => {
    const user = role === 'agent' ? MOCK_AGENT : MOCK_CLIENT_USER
    setUser(user, 'demo-token')
    navigate(role === 'agent' ? '/app/dashboard' : '/portal/projects')
  }

  return (
    <div className="min-h-dvh bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600">
              <svg className="h-4.5 w-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5" />
              </svg>
            </div>
            <span className="text-lg font-bold text-gray-900 tracking-tight">Canvly</span>
            <span className="ml-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">BETA</span>
          </div>
          <div className="flex items-center gap-3">
            {/* Language toggle */}
            <div className="flex rounded-lg border border-gray-200 overflow-hidden">
              {(['es', 'en'] as const).map((lang) => (
                <button key={lang} onClick={() => changeLocale(lang)}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors ${locale === lang ? 'bg-gray-900 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
            <button onClick={() => navigate('/login')}
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
              {isEn ? 'Log in' : 'Ingresar'}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-24">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50/40 pointer-events-none" />
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-indigo-100/60 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-purple-100/60 blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
              {isEn ? 'Portfolio demo · No registration required' : 'Demo de portafolio · Sin registro requerido'}
            </span>
            <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 leading-tight">
              {isEn ? (
                <>The studio tool for<br /><span className="text-indigo-600">creative agencies</span></>
              ) : (
                <>La herramienta de estudio<br />para <span className="text-indigo-600">agencias creativas</span></>
              )}
            </h1>
            <p className="mt-6 text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
              {isEn
                ? 'Manage projects end-to-end: interactive timeline, visual client approvals, invoicing and templates — in one place.'
                : 'Gestioná proyectos de punta a punta: timeline interactivo, aprobaciones visuales del cliente, facturación y plantillas — en un solo lugar.'}
            </p>

            {/* CTA — two demo roles */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button onClick={() => loginAs('agent')}
                className="group flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 transition-all">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {isEn ? 'Enter as Agent' : 'Entrar como Agente'}
                <span className="text-indigo-300">·</span>
                <span className="text-xs text-indigo-300">{isEn ? 'Full dashboard' : 'Panel completo'}</span>
              </button>
              <button onClick={() => loginAs('client')}
                className="group flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-semibold text-gray-800 shadow-sm hover:border-gray-300 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 transition-all">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {isEn ? 'Enter as Client' : 'Entrar como Cliente'}
                <span className="text-gray-300">·</span>
                <span className="text-xs text-gray-400">{isEn ? 'Minimal portal' : 'Portal simplificado'}</span>
              </button>
            </div>
            <p className="mt-4 text-xs text-gray-400">
              {isEn ? '✓ No sign-up · ✓ Mock data pre-loaded · ✓ All features available' : '✓ Sin registro · ✓ Datos de ejemplo precargados · ✓ Todas las funciones disponibles'}
            </p>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50/60">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              {isEn ? 'How it works' : 'Cómo funciona'}
            </h2>
            <p className="mt-3 text-gray-500">
              {isEn ? 'From brief to approval in four clear steps.' : 'Del brief a la aprobación en cuatro pasos claros.'}
            </p>
          </div>
          <div className="relative">
            {/* Connector line */}
            <div className="absolute left-[28px] top-8 bottom-8 w-px bg-gradient-to-b from-indigo-300 via-purple-300 to-indigo-300 hidden md:block" />
            <div className="space-y-8">
              {FLOW_STEPS.map((step, i) => (
                <motion.div key={step.n} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="flex gap-6 items-start">
                  <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white text-sm font-bold shadow-lg shadow-indigo-200">
                    {step.n}
                  </div>
                  <div className="pt-3">
                    <h3 className="font-semibold text-gray-900 text-lg">{isEn ? step.labelEn : step.label}</h3>
                    <p className="mt-1 text-gray-500 leading-relaxed">{isEn ? step.descEn : step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              {isEn ? 'Everything in one place' : 'Todo en un solo lugar'}
            </h2>
            <p className="mt-3 text-gray-500 max-w-xl mx-auto">
              {isEn
                ? 'Canvly replaces the patchwork of Notion + WeTransfer + spreadsheets + email chains.'
                : 'Canvly reemplaza el patchwork de Notion + WeTransfer + planillas + cadenas de emails.'}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.07 }}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md hover:border-gray-200 transition-all">
                <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${f.color}`}>
                  {f.icon}
                </div>
                <h3 className="font-semibold text-gray-900">{isEn ? f.titleEn : f.title}</h3>
                <p className="mt-2 text-sm text-gray-500 leading-relaxed">{isEn ? f.descEn : f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech stack — portfolio signal */}
      <section className="py-16 bg-gray-900">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <p className="mb-6 text-xs font-semibold uppercase tracking-widest text-gray-400">
            {isEn ? 'Built with' : 'Construido con'}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {['React 19', 'TypeScript', 'Framer Motion', 'Zustand', 'TanStack Virtual', 'react-i18next', 'Tailwind CSS', 'Vitest', 'Vite'].map((tech) => (
              <span key={tech} className="rounded-full border border-gray-700 px-4 py-1.5 text-sm font-medium text-gray-300">
                {tech}
              </span>
            ))}
          </div>
          <p className="mt-8 text-sm text-gray-500">
            {isEn
              ? '54 tests · TypeScript strict · WCAG 2.1 AA headless components · Persisted state · i18n ES/EN'
              : '54 tests · TypeScript strict · Componentes headless WCAG 2.1 AA · Estado persistido · i18n ES/EN'}
          </p>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-20 bg-gradient-to-br from-indigo-600 to-purple-700">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="text-3xl font-bold text-white">
            {isEn ? 'Ready to explore?' : '¿Listo para explorar?'}
          </h2>
          <p className="mt-3 text-indigo-200">
            {isEn ? 'No registration required. Pick a role and start.' : 'Sin registro. Elegí un rol y empezá.'}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => loginAs('agent')}
              className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 shadow-lg transition-colors">
              {isEn ? 'Agent Dashboard →' : 'Panel de Agente →'}
            </button>
            <button onClick={() => loginAs('client')}
              className="rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors">
              {isEn ? 'Client Portal →' : 'Portal del Cliente →'}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
