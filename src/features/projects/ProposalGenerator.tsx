import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Project } from '@/types'
import { useLocale } from '@/core/i18n/useLocale'

interface ProposalGeneratorProps {
  project: Project
}

export function ProposalGenerator({ project }: ProposalGeneratorProps) {
  const [generating, setGenerating] = useState(false)
  const [done, setDone] = useState(false)
  const { formatCurrency, formatDate } = useLocale()
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const generatePDF = async () => {
    setGenerating(true)

    // Build HTML content for the proposal
    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Propuesta — ${project.name}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1a1814; padding: 48px; max-width: 720px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 48px; padding-bottom: 24px; border-bottom: 2px solid #6366f1; }
  .logo { font-size: 24px; font-weight: 800; color: #4f46e5; letter-spacing: -0.5px; }
  .badge { background: #eef2ff; color: #4f46e5; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 600; }
  .title { font-size: 28px; font-weight: 800; color: #1a1814; margin-bottom: 8px; }
  .subtitle { font-size: 14px; color: #6b6760; }
  .section { margin-bottom: 32px; }
  .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #9b9792; margin-bottom: 12px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .info-item label { display: block; font-size: 11px; color: #9b9792; margin-bottom: 3px; }
  .info-item p { font-size: 14px; font-weight: 600; color: #1a1814; }
  .desc { font-size: 14px; color: #6b6760; line-height: 1.7; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #9b9792; padding: 8px 12px; border-bottom: 2px solid #f0eeea; }
  td { padding: 12px; border-bottom: 1px solid #f0eeea; font-size: 13px; vertical-align: top; }
  .phase-dot { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 8px; }
  .status-chip { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 600; }
  .status-completed { background: #f0fdf4; color: #15803d; }
  .status-in_progress { background: #eff6ff; color: #1d4ed8; }
  .status-pending { background: #f9fafb; color: #6b7280; }
  .status-blocked { background: #fef2f2; color: #dc2626; }
  .total-row { background: #f8f7ff; }
  .total-row td { font-weight: 700; color: #4f46e5; font-size: 15px; border-bottom: none; padding-top: 16px; }
  .footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid #f0eeea; display: flex; justify-content: space-between; align-items: center; }
  .footer p { font-size: 11px; color: #9b9792; }
  .signature-box { border: 1px dashed #e5e3dd; border-radius: 8px; padding: 24px 32px; text-align: center; margin-top: 32px; }
  .signature-box p { font-size: 11px; color: #9b9792; }
  .signature-line { border-bottom: 1px solid #1a1814; width: 200px; margin: 24px auto 8px; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">Canvly</div>
      <div style="margin-top:4px;" class="subtitle">${isEn ? 'Creative Project Studio' : 'Studio de proyectos creativos'}</div>
    </div>
    <div class="badge">${isEn ? 'PROPOSAL' : 'PROPUESTA'}</div>
  </div>

  <div class="section">
    <h1 class="title">${project.name}</h1>
    ${project.description ? `<p class="subtitle" style="margin-top:8px;">${project.description}</p>` : ''}
  </div>

  <div class="section">
    <p class="section-title">${isEn ? 'Project Information' : 'Información del proyecto'}</p>
    <div class="info-grid">
      <div class="info-item"><label>${isEn ? 'Client' : 'Cliente'}</label><p>${project.client.name}${project.client.company ? ` — ${project.client.company}` : ''}</p></div>
      <div class="info-item"><label>${isEn ? 'Budget' : 'Presupuesto'}</label><p>${formatCurrency(project.budget, project.currency)}</p></div>
      <div class="info-item"><label>${isEn ? 'Start date' : 'Fecha de inicio'}</label><p>${formatDate(project.startDate)}</p></div>
      ${project.endDate ? `<div class="info-item"><label>${isEn ? 'End date' : 'Fecha de cierre'}</label><p>${formatDate(project.endDate)}</p></div>` : ''}
    </div>
  </div>

  ${project.phases.length > 0 ? `
  <div class="section">
    <p class="section-title">${isEn ? 'Project Phases' : 'Fases del proyecto'}</p>
    <table>
      <tr>
        <th>${isEn ? 'Phase' : 'Fase'}</th>
        <th>${isEn ? 'Start' : 'Inicio'}</th>
        <th>${isEn ? 'End' : 'Fin'}</th>
        <th>${isEn ? 'Status' : 'Estado'}</th>
      </tr>
      ${project.phases.map(ph => `
      <tr>
        <td><span class="phase-dot" style="background:${ph.color}"></span>${ph.name}${ph.description ? `<br><span style="font-size:11px;color:#9b9792">${ph.description}</span>` : ''}</td>
        <td>${formatDate(ph.startDate)}</td>
        <td>${formatDate(ph.endDate)}</td>
        <td><span class="status-chip status-${ph.status}">${ph.status === 'completed' ? (isEn ? 'Completed' : 'Completada') : ph.status === 'in_progress' ? (isEn ? 'In progress' : 'En progreso') : ph.status === 'blocked' ? (isEn ? 'Blocked' : 'Bloqueada') : (isEn ? 'Pending' : 'Pendiente')}</span></td>
      </tr>`).join('')}
      <tr class="total-row">
        <td colspan="3">${isEn ? 'Total budget' : 'Presupuesto total'}</td>
        <td>${formatCurrency(project.budget, project.currency)}</td>
      </tr>
    </table>
  </div>` : ''}

  <div class="signature-box">
    <p>${isEn ? 'Client approval signature' : 'Firma de aprobación del cliente'}</p>
    <div class="signature-line"></div>
    <p>${project.client.name} · ${project.client.email}</p>
    <div style="margin-top:16px; display:grid; grid-template-columns:1fr 1fr; gap:16px; text-align:left; max-width:400px; margin-left:auto; margin-right:auto;">
      <div><p style="font-size:11px;color:#9b9792">${isEn ? 'Place' : 'Lugar'}</p><div style="border-bottom:1px solid #e5e3dd;height:24px;"></div></div>
      <div><p style="font-size:11px;color:#9b9792">${isEn ? 'Date' : 'Fecha'}</p><div style="border-bottom:1px solid #e5e3dd;height:24px;"></div></div>
    </div>
  </div>

  <div class="footer">
    <p>Canvly · ${isEn ? 'Creative Project Studio' : 'Studio de proyectos creativos'}</p>
    <p>${isEn ? 'Generated on' : 'Generado el'} ${new Date().toLocaleDateString(isEn ? 'en-US' : 'es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
  </div>
</body>
</html>`

    // Use print dialog to save as PDF
    const printWindow = window.open('', '_blank')
    if (!printWindow) { setGenerating(false); return }

    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print()
        setGenerating(false)
        setDone(true)
        setTimeout(() => setDone(false), 3000)
      }, 500)
    }
  }

  return (
    <div className="relative inline-block">
      <button
        onClick={generatePDF}
        disabled={generating}
        className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-all"
      >
        <AnimatePresence mode="wait">
          {generating ? (
            <motion.svg key="spin" className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </motion.svg>
          ) : done ? (
            <motion.svg key="check" className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
              initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </motion.svg>
          ) : (
            <motion.svg key="pdf" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </motion.svg>
          )}
        </AnimatePresence>
        {generating ? (isEn ? 'Generating...' : 'Generando...') : done ? (isEn ? 'Opened!' : '¡Abierto!') : (isEn ? 'Generate proposal' : 'Generar propuesta')}
      </button>
    </div>
  )
}
