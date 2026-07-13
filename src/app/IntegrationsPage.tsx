import { useState } from 'react'
import { motion } from 'framer-motion'
import { Modal } from '@/headless/Modal/Modal'
import { useProjectsStore } from '@/store/projects.store'
import type { Integration } from '@/types'

const INTEGRATION_META: Record<string, { icon: string; description: string; descriptionEn: string; color: string }> = {
  slack: {
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zm10.122 2.521a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.268 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zm-2.523 10.122a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zm0-1.268a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z"/></svg>`,
    description: 'Recibí notificaciones de aprobaciones, comentarios y cambios de estado directamente en tu canal de Slack.',
    descriptionEn: 'Receive notifications about approvals, comments and status changes directly in your Slack channel.',
    color: 'text-[#4A154B]',
  },
  figma: {
    icon: `<svg viewBox="0 0 38 57" fill="currentColor"><path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE"/><path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83"/><path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262"/><path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E"/><path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF"/></svg>`,
    description: 'Embebé frames de Figma directamente como entregas. El cliente puede ver el diseño sin necesidad de exportar archivos.',
    descriptionEn: 'Embed Figma frames directly as deliveries. Clients can review designs without needing to export files.',
    color: 'text-[#F24E1E]',
  },
  google_drive: {
    icon: `<svg viewBox="0 0 87.3 78" fill="currentColor"><path d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3L27.5 53H0c0 1.55.4 3.1 1.2 4.5l5.4 9.35z" fill="#0066DA"/><path d="M43.65 25L29.9 0c-1.35.8-2.5 1.9-3.3 3.3L1.2 48.5c-.8 1.4-1.2 2.95-1.2 4.5h27.5l16.15-28z" fill="#00AC47"/><path d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5H60l5.55 10.5L73.55 76.8z" fill="#EA4335"/><path d="M43.65 25L57.4 0c-1.35-.8-2.85-1.25-4.5-1.25H34.25c-1.65 0-3.15.45-4.5 1.25L43.65 25z" fill="#00832D"/><path d="M60.1 53H27.5L13.75 76.8c1.35.8 2.85 1.25 4.5 1.25h50.8c1.65 0 3.15-.45 4.5-1.25L60.1 53z" fill="#2684FC"/><path d="M73.4 26.5L59.65 3.3c-.8-1.4-1.95-2.5-3.3-3.3L43.65 25 60.1 53h27.45c0-1.55-.4-3.1-1.2-4.5L73.4 26.5z" fill="#FFBA00"/></svg>`,
    description: 'Subí archivos directamente desde Google Drive sin necesidad de descargar y re-subir.',
    descriptionEn: 'Upload files directly from Google Drive without having to download and re-upload.',
    color: 'text-[#4285F4]',
  },
  zapier: {
    icon: `<svg viewBox="0 0 24 24" fill="#FF4A00"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm4.935 13.508h-3.443l2.437 2.437a1.036 1.036 0 01-1.463 1.463l-2.437-2.437v3.444a1.036 1.036 0 01-2.071 0v-3.444l-2.437 2.437a1.036 1.036 0 01-1.463-1.463l2.437-2.437H5.052a1.036 1.036 0 010-2.072h3.443L6.059 9.0a1.036 1.036 0 011.463-1.463l2.437 2.437V6.53a1.036 1.036 0 012.071 0v3.443L14.467 7.537A1.036 1.036 0 0115.93 9l-2.437 2.437h3.443a1.036 1.036 0 010 2.072z"/></svg>`,
    description: 'Conectá Canvly con +5000 aplicaciones. Automatizá tareas como crear proyectos desde CRMs o notificar a tu equipo.',
    descriptionEn: 'Connect Canvly with 5000+ apps. Automate tasks like creating projects from CRMs or notifying your team.',
    color: 'text-[#FF4A00]',
  },
}

export function IntegrationsPage() {
  const { integrations, updateIntegration } = useProjectsStore()
  const [configuring, setConfiguring] = useState<Integration | null>(null)
  const [channel, setChannel] = useState('')
  const [webhook, setWebhook] = useState('')
  const [saved, setSaved] = useState(false)
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const handleConnect = (int: Integration) => {
    if (int.connected) {
      updateIntegration({ ...int, connected: false, connectedAt: null, config: {} })
    } else {
      setConfiguring(int)
      setChannel(int.config.channel ?? '')
      setWebhook(int.config.webhook ?? '')
    }
  }

  const handleSaveConfig = () => {
    if (!configuring) return
    updateIntegration({
      ...configuring,
      connected: true,
      connectedAt: new Date().toISOString(),
      config: {
        channel: channel || '#general',
        webhook: webhook || 'https://hooks.slack.com/demo',
      },
    })
    setSaved(true)
    setTimeout(() => { setSaved(false); setConfiguring(null) }, 1500)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900">{isEn ? 'Integrations' : 'Integraciones'}</h1>
        <p className="text-sm text-gray-500">
          {isEn ? 'Connect Canvly with your existing tools' : 'Conectá Canvly con tus herramientas existentes'}
        </p>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {integrations.map((int, i) => {
            const meta = INTEGRATION_META[int.type]
            return (
              <motion.div
                key={int.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="rounded-2xl border border-gray-200 bg-white p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gray-50 ${meta.color}`}
                      dangerouslySetInnerHTML={{ __html: `<span class="h-6 w-6 block">${meta.icon}</span>` }}
                    />
                    <div>
                      <p className="font-semibold text-gray-900">{int.name}</p>
                      {int.connected && int.connectedAt && (
                        <p className="text-xs text-green-600 font-medium">
                          ✓ {isEn ? 'Connected' : 'Conectado'}
                          {int.config.channel ? ` · ${int.config.channel}` : ''}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleConnect(int)}
                    className={`flex-shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      int.connected
                        ? 'border border-gray-200 text-gray-600 hover:bg-gray-100'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {int.connected ? (isEn ? 'Disconnect' : 'Desconectar') : (isEn ? 'Connect' : 'Conectar')}
                  </button>
                </div>

                <p className="mt-3 text-sm text-gray-500 leading-relaxed">
                  {isEn ? meta.descriptionEn : meta.description}
                </p>

                {int.connected && int.type === 'slack' && (
                  <div className="mt-4 rounded-xl bg-green-50 border border-green-100 px-3 py-2">
                    <p className="text-xs text-green-700 font-medium">
                      {isEn ? 'Notifications active in ' : 'Notificaciones activas en '}{int.config.channel}
                    </p>
                  </div>
                )}

                {!int.connected && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {getFeatureTags(int.type, isEn).map((tag) => (
                      <span key={tag} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>

        {/* Coming soon section */}
        <div className="mt-8">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
            {isEn ? 'Coming soon' : 'Próximamente'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {(['Stripe', 'Notion', 'Dropbox']).map((name) => (
              <div key={name} className="flex items-center gap-3 rounded-xl border border-dashed border-gray-200 p-4 opacity-60">
                <div className="h-9 w-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 16.875h3.375m0 0h3.375m-3.375 0V13.5m0 3.375v3.375M6 10.5h2.25a2.25 2.25 0 002.25-2.25V6a2.25 2.25 0 00-2.25-2.25H6A2.25 2.25 0 003.75 6v2.25A2.25 2.25 0 006 10.5zm0 9.75h2.25A2.25 2.25 0 0010.5 18v-2.25a2.25 2.25 0 00-2.25-2.25H6a2.25 2.25 0 00-2.25 2.25V18A2.25 2.25 0 006 20.25zm9.75-9.75H18a2.25 2.25 0 002.25-2.25V6A2.25 2.25 0 0018 3.75h-2.25A2.25 2.25 0 0013.5 6v2.25a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">{name}</p>
                  <p className="text-xs text-gray-400">{isEn ? 'In development' : 'En desarrollo'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Slack config modal */}
      <Modal
        open={configuring !== null}
        onClose={() => setConfiguring(null)}
        title={isEn ? `Connect ${configuring?.name}` : `Conectar ${configuring?.name}`}
        size="sm"
      >
        {saved ? (
          <div className="flex flex-col items-center py-6 gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <p className="font-semibold text-gray-900">{isEn ? 'Connected!' : '¡Conectado!'}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                {isEn ? 'Slack channel' : 'Canal de Slack'}
              </label>
              <input
                type="text"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                placeholder="#proyectos"
                autoFocus
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Webhook URL
              </label>
              <input
                type="url"
                value={webhook}
                onChange={(e) => setWebhook(e.target.value)}
                placeholder="https://hooks.slack.com/services/..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <p className="text-xs text-gray-400">
              {isEn
                ? 'You can get the webhook URL from your Slack workspace settings → Incoming Webhooks.'
                : 'Encontrás la URL del webhook en la configuración de tu workspace de Slack → Incoming Webhooks.'}
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setConfiguring(null)} className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors">
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button onClick={handleSaveConfig} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
                {isEn ? 'Connect' : 'Conectar'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function getFeatureTags(type: string, isEn: boolean): string[] {
  const tags: Record<string, { es: string[]; en: string[] }> = {
    slack: { es: ['Notificaciones', 'Aprobaciones', 'Comentarios'], en: ['Notifications', 'Approvals', 'Comments'] },
    figma: { es: ['Embeds', 'Live preview', 'Sin exportar'], en: ['Embeds', 'Live preview', 'No export needed'] },
    google_drive: { es: ['Subida directa', 'Gestión de archivos'], en: ['Direct upload', 'File management'] },
    zapier: { es: ['5000+ apps', 'Automatización', 'Webhooks'], en: ['5000+ apps', 'Automation', 'Webhooks'] },
  }
  return isEn ? (tags[type]?.en ?? []) : (tags[type]?.es ?? [])
}
