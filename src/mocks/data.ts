import type {
  Project, AuthUser, Delivery, DeliveryVersion, DeliveryComment,
  Invoice, Notification, ProjectTemplate, Integration, OrgPlan
} from '@/types'
import { deepShiftDates } from './dateShift'

// ─── Clients ──────────────────────────────────────────────────────────────────

const RAW_CLIENT = {
  id: 'c1', name: 'Valentina Pérez', email: 'vale@acme.co',
  company: 'Acme Studio', avatarUrl: null, locale: 'es-AR', currency: 'USD',
  createdAt: '2025-01-10T00:00:00Z',
}

const RAW_CLIENT_2 = {
  id: 'c2', name: 'Lucas Moreira', email: 'lucas@beta.io',
  company: 'Beta Collective', avatarUrl: null, locale: 'en-US', currency: 'USD',
  createdAt: '2025-02-01T00:00:00Z',
}

const RAW_CLIENT_3 = {
  id: 'c3', name: 'Mariana Torres', email: 'maru@nube.ar',
  company: null, avatarUrl: null, locale: 'es-AR', currency: 'USD',
  createdAt: '2025-03-01T00:00:00Z',
}

// ─── Delivery helpers ─────────────────────────────────────────────────────────

function makeVersion(id: string, deliveryId: string, version: number, label = ''): DeliveryVersion {
  return {
    id, deliveryId, version,
    fileUrl: `https://picsum.photos/seed/${id}/800/600`,
    fileType: 'image',
    thumbnailUrl: `https://picsum.photos/seed/${id}/320/240`,
    uploadedAt: '2025-03-20T10:00:00Z',
    uploadedBy: 'agent1',
    fileName: `entrega-v${version}${label ? '-' + label : ''}.png`,
    fileSizeBytes: 1_240_000 + version * 80_000,
  }
}

function makeComment(
  id: string, deliveryId: string, versionId: string,
  authorName: string, authorRole: 'agent' | 'client',
  content: string,
  position: { x: number; y: number } | null = null,
  replies: DeliveryComment['replies'] = []
): DeliveryComment {
  return {
    id, deliveryId, versionId,
    authorId: authorRole === 'client' ? 'c1' : 'agent1',
    authorName, authorRole, content, position,
    createdAt: '2025-03-21T09:00:00Z',
    resolvedAt: null, resolvedBy: null, replies,
  }
}

const D1_V1 = makeVersion('dv1b', 'd1', 1, 'inicial')
const D1_V2 = makeVersion('dv1', 'd1', 2, 'ajuste-color')
const D2_V1 = makeVersion('dv2', 'd2', 1, 'final')
const D3_V1 = makeVersion('dv3', 'd3', 1, 'homepage')

const DELIVERY_1: Delivery = {
  id: 'd1', projectId: 'p1', phaseId: 'ph3',
  name: 'Propuesta de logotipo',
  status: 'in_review', approvalStatus: 'pending',
  currentVersion: D1_V2,
  versions: [D1_V1, D1_V2],
  comments: [
    makeComment('dc1', 'd1', 'dv1b', 'Valentina Pérez', 'client',
      'El azul se siente muy oscuro para la marca que buscamos. ¿Podemos probarlo más claro?',
      { x: 0.32, y: 0.41 },
      [{ id: 'dcr1', commentId: 'dc1', authorId: 'agent1', authorName: 'Sofía Herrera', authorRole: 'agent', content: 'Perfecto, tomado. Subo versión 2 con el ajuste.', createdAt: '2025-03-21T10:00:00Z' }]
    ),
    makeComment('dc2', 'd1', 'dv1', 'Sofía Herrera', 'agent',
      'Versión 2 subida con el tono más claro. ¿Cómo lo ves ahora?', null
    ),
  ],
  dueDate: '2025-04-01', approvedAt: null, approvedBy: null, signature: null,
}

const DELIVERY_2: Delivery = {
  id: 'd2', projectId: 'p1', phaseId: 'ph3',
  name: 'Paleta de colores',
  status: 'approved', approvalStatus: 'approved',
  currentVersion: D2_V1,
  versions: [D2_V1],
  comments: [
    makeComment('dc3', 'd2', 'dv2', 'Valentina Pérez', 'client', '¡Perfecta! Aprobado.', null),
  ],
  dueDate: '2025-03-28', approvedAt: '2025-03-25T14:00:00Z', approvedBy: 'c1',
  signature: {
    approvedAt: '2025-03-25T14:02:33Z', approvedBy: 'c1',
    approverName: 'Valentina Pérez', approverRole: 'client',
    ipAddress: '186.12.45.22', userAgent: 'Mozilla/5.0 (Macintosh)',
  },
}

const DELIVERY_3: Delivery = {
  id: 'd3', projectId: 'p2', phaseId: 'ph8',
  name: 'Homepage — Desktop',
  status: 'submitted', approvalStatus: 'pending',
  currentVersion: D3_V1,
  versions: [D3_V1],
  comments: [],
  dueDate: '2025-04-10', approvedAt: null, approvedBy: null, signature: null,
}

// ─── Projects ─────────────────────────────────────────────────────────────────

export const RAW_PROJECTS: Project[] = [
  {
    id: 'p1', name: 'Rediseño de marca Acme',
    description: 'Renovación completa de identidad visual para Acme Studio. Incluye logotipo, paleta de colores, tipografía, y guía de marca.',
    status: 'active', client: RAW_CLIENT, agentId: 'agent1',
    budget: 8500, currency: 'USD',
    startDate: '2025-03-01', endDate: '2025-05-31',
    coverImageUrl: null, templateId: 'tmpl-branding', tags: ['branding', 'identidad'],
    createdAt: '2025-02-20T00:00:00Z', updatedAt: '2025-03-15T00:00:00Z',
    deliveries: [DELIVERY_1, DELIVERY_2],
    phases: [
      { id: 'ph1', projectId: 'p1', name: 'Brief', status: 'completed', startDate: '2025-03-01', endDate: '2025-03-07', order: 0, dependsOn: [], color: '#6366f1', description: 'Relevamiento de necesidades y objetivos.' },
      { id: 'ph2', projectId: 'p1', name: 'Investigación', status: 'completed', startDate: '2025-03-08', endDate: '2025-03-21', order: 1, dependsOn: ['ph1'], color: '#8b5cf6', description: 'Análisis de competencia y benchmarking.' },
      { id: 'ph3', projectId: 'p1', name: 'Diseño', status: 'in_progress', startDate: '2025-03-22', endDate: '2025-04-18', order: 2, dependsOn: ['ph2'], color: '#a78bfa', description: 'Desarrollo de propuestas visuales.' },
      { id: 'ph4', projectId: 'p1', name: 'Revisión', status: 'pending', startDate: '2025-04-19', endDate: '2025-05-09', order: 3, dependsOn: ['ph3'], color: '#c4b5fd', description: 'Feedback y ajustes con el cliente.' },
      { id: 'ph5', projectId: 'p1', name: 'Entrega final', status: 'pending', startDate: '2025-05-10', endDate: '2025-05-31', order: 4, dependsOn: ['ph4'], color: '#ddd6fe', description: 'Exportación de archivos finales.' },
    ],
  },
  {
    id: 'p2', name: 'Sitio web Beta Collective',
    description: 'Diseño y desarrollo del nuevo sitio institucional. Incluye homepage, servicios, equipo y contacto.',
    status: 'in_review', client: RAW_CLIENT_2, agentId: 'agent1',
    budget: 12000, currency: 'USD',
    startDate: '2025-02-01', endDate: '2025-04-30',
    coverImageUrl: null, templateId: 'tmpl-web', tags: ['web', 'ui'],
    createdAt: '2025-01-25T00:00:00Z', updatedAt: '2025-03-10T00:00:00Z',
    deliveries: [DELIVERY_3],
    phases: [
      { id: 'ph6', projectId: 'p2', name: 'Wireframes', status: 'completed', startDate: '2025-02-01', endDate: '2025-02-14', order: 0, dependsOn: [], color: '#0ea5e9', description: null },
      { id: 'ph7', projectId: 'p2', name: 'UI Design', status: 'completed', startDate: '2025-02-15', endDate: '2025-03-14', order: 1, dependsOn: ['ph6'], color: '#38bdf8', description: null },
      { id: 'ph8', projectId: 'p2', name: 'Desarrollo', status: 'in_progress', startDate: '2025-03-15', endDate: '2025-04-15', order: 2, dependsOn: ['ph7'], color: '#7dd3fc', description: null },
    ],
  },
  {
    id: 'p3', name: 'Campaña social Q2',
    description: 'Assets para redes sociales. Instagram, LinkedIn y banner para newsletter.',
    status: 'draft', client: RAW_CLIENT, agentId: 'agent1',
    budget: 3200, currency: 'USD',
    startDate: '2025-04-01', endDate: '2025-06-30',
    coverImageUrl: null, templateId: null, tags: ['social', 'contenido'],
    createdAt: '2025-03-20T00:00:00Z', updatedAt: '2025-03-20T00:00:00Z',
    deliveries: [],
    phases: [
      { id: 'ph9', projectId: 'p3', name: 'Brief', status: 'pending', startDate: '2025-04-01', endDate: '2025-04-07', order: 0, dependsOn: [], color: '#f43f5e', description: null },
      { id: 'ph10', projectId: 'p3', name: 'Producción', status: 'pending', startDate: '2025-04-08', endDate: '2025-05-31', order: 1, dependsOn: ['ph9'], color: '#fb7185', description: null },
    ],
  },
]

// ─── Users ────────────────────────────────────────────────────────────────────

export const MOCK_AGENT: AuthUser = {
  id: 'agent1', email: 'hola@canvly.io', name: 'Sofía Herrera',
  role: 'agent', avatarUrl: null, projectAccess: 'all', plan: 'pro',
}

export const MOCK_CLIENT_USER: AuthUser = {
  id: 'c1', email: 'vale@acme.co', name: 'Valentina Pérez',
  role: 'client', avatarUrl: null, projectAccess: ['p1'],
}

// ─── Invoices ─────────────────────────────────────────────────────────────────

export const RAW_INVOICES: Invoice[] = [
  {
    id: 'inv-001', projectId: 'p1', projectName: 'Rediseño de marca Acme',
    clientName: 'Valentina Pérez', clientEmail: 'vale@acme.co',
    amount: 4250, currency: 'USD', status: 'paid',
    issueDate: '2025-03-01', dueDate: '2025-03-15', paidAt: '2025-03-12',
    notes: '50% inicial del proyecto.',
    items: [
      { id: 'ii1', description: 'Brief + Investigación', quantity: 1, unitPrice: 2000, total: 2000 },
      { id: 'ii2', description: 'Dirección de arte — anticipo', quantity: 1, unitPrice: 2250, total: 2250 },
    ],
  },
  {
    id: 'inv-002', projectId: 'p1', projectName: 'Rediseño de marca Acme',
    clientName: 'Valentina Pérez', clientEmail: 'vale@acme.co',
    amount: 4250, currency: 'USD', status: 'sent',
    issueDate: '2025-04-01', dueDate: '2025-04-30', paidAt: null,
    notes: '50% final — contra entrega.',
    items: [
      { id: 'ii3', description: 'Diseño final + revisiones', quantity: 1, unitPrice: 2500, total: 2500 },
      { id: 'ii4', description: 'Entrega de archivos y guía de marca', quantity: 1, unitPrice: 1750, total: 1750 },
    ],
  },
  {
    id: 'inv-003', projectId: 'p2', projectName: 'Sitio web Beta Collective',
    clientName: 'Lucas Moreira', clientEmail: 'lucas@beta.io',
    amount: 6000, currency: 'USD', status: 'paid',
    issueDate: '2025-02-01', dueDate: '2025-02-28', paidAt: '2025-02-20',
    notes: null,
    items: [
      { id: 'ii5', description: 'Wireframes + UX', quantity: 1, unitPrice: 3000, total: 3000 },
      { id: 'ii6', description: 'UI Design — anticipo', quantity: 1, unitPrice: 3000, total: 3000 },
    ],
  },
  {
    id: 'inv-004', projectId: 'p2', projectName: 'Sitio web Beta Collective',
    clientName: 'Lucas Moreira', clientEmail: 'lucas@beta.io',
    amount: 6000, currency: 'USD', status: 'overdue',
    issueDate: '2025-03-01', dueDate: '2025-03-31', paidAt: null,
    notes: 'Pago pendiente hace 30+ días.',
    items: [
      { id: 'ii7', description: 'UI Design — cierre', quantity: 1, unitPrice: 2000, total: 2000 },
      { id: 'ii8', description: 'Desarrollo frontend', quantity: 40, unitPrice: 100, total: 4000 },
    ],
  },
  {
    id: 'inv-005', projectId: 'p3', projectName: 'Campaña social Q2',
    clientName: 'Valentina Pérez', clientEmail: 'vale@acme.co',
    amount: 1600, currency: 'USD', status: 'draft',
    issueDate: '2025-04-01', dueDate: '2025-04-15', paidAt: null,
    notes: null,
    items: [
      { id: 'ii9', description: 'Diseño de assets — paquete 20 piezas', quantity: 20, unitPrice: 80, total: 1600 },
    ],
  },
]

// ─── Notifications ────────────────────────────────────────────────────────────

export const RAW_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1', type: 'delivery_approved', read: false,
    title: 'Entrega aprobada',
    body: 'Valentina Pérez aprobó "Paleta de colores" en Rediseño de marca Acme.',
    projectId: 'p1', projectName: 'Rediseño de marca Acme',
    createdAt: '2025-03-25T14:02:00Z',
    actionUrl: '/app/projects/p1',
  },
  {
    id: 'n2', type: 'comment_added', read: false,
    title: 'Nuevo comentario',
    body: 'Valentina Pérez comentó en "Propuesta de logotipo".',
    projectId: 'p1', projectName: 'Rediseño de marca Acme',
    createdAt: '2025-03-21T09:05:00Z',
    actionUrl: '/app/projects/p1',
  },
  {
    id: 'n3', type: 'delivery_revision_requested', read: true,
    title: 'Revisión solicitada',
    body: 'Lucas Moreira solicitó cambios en "Homepage — Desktop".',
    projectId: 'p2', projectName: 'Sitio web Beta Collective',
    createdAt: '2025-03-20T16:00:00Z',
    actionUrl: '/app/projects/p2',
  },
  {
    id: 'n4', type: 'phase_completed', read: true,
    title: 'Fase completada',
    body: 'La fase "Investigación" de Rediseño de marca Acme fue marcada como completada.',
    projectId: 'p1', projectName: 'Rediseño de marca Acme',
    createdAt: '2025-03-21T18:00:00Z',
    actionUrl: '/app/projects/p1',
  },
]

// ─── Templates ────────────────────────────────────────────────────────────────

export const RAW_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'tmpl-branding', name: 'Identidad de marca',
    description: 'Brief → Investigación → Diseño → Revisión → Entrega final.',
    createdAt: '2025-01-01T00:00:00Z',
    phases: [
      { name: 'Brief', order: 0, dependsOn: [], color: '#6366f1', description: 'Relevamiento de objetivos y referencias.' },
      { name: 'Investigación', order: 1, dependsOn: [], color: '#8b5cf6', description: 'Análisis de competencia y benchmarking.' },
      { name: 'Diseño', order: 2, dependsOn: [], color: '#a78bfa', description: 'Propuestas visuales.' },
      { name: 'Revisión', order: 3, dependsOn: [], color: '#c4b5fd', description: 'Feedback y ajustes.' },
      { name: 'Entrega final', order: 4, dependsOn: [], color: '#ddd6fe', description: 'Archivos finales y guía de marca.' },
    ],
  },
  {
    id: 'tmpl-web', name: 'Sitio web',
    description: 'Wireframes → UI Design → Desarrollo → QA → Lanzamiento.',
    createdAt: '2025-01-01T00:00:00Z',
    phases: [
      { name: 'Wireframes', order: 0, dependsOn: [], color: '#0ea5e9', description: null },
      { name: 'UI Design', order: 1, dependsOn: [], color: '#38bdf8', description: null },
      { name: 'Desarrollo', order: 2, dependsOn: [], color: '#7dd3fc', description: null },
      { name: 'QA', order: 3, dependsOn: [], color: '#bae6fd', description: null },
      { name: 'Lanzamiento', order: 4, dependsOn: [], color: '#e0f2fe', description: null },
    ],
  },
  {
    id: 'tmpl-social', name: 'Campaña de contenido',
    description: 'Brief → Concepto → Producción → Entrega.',
    createdAt: '2025-01-01T00:00:00Z',
    phases: [
      { name: 'Brief', order: 0, dependsOn: [], color: '#f43f5e', description: null },
      { name: 'Concepto creativo', order: 1, dependsOn: [], color: '#fb7185', description: null },
      { name: 'Producción', order: 2, dependsOn: [], color: '#fda4af', description: null },
      { name: 'Entrega', order: 3, dependsOn: [], color: '#fecdd3', description: null },
    ],
  },
  {
    id: 'tmpl-editorial', name: 'Proyecto editorial',
    description: 'Concepto → Escritura → Diseño → Corrección → Impresión.',
    createdAt: '2025-01-01T00:00:00Z',
    phases: [
      { name: 'Concepto', order: 0, dependsOn: [], color: '#d97706', description: null },
      { name: 'Redacción', order: 1, dependsOn: [], color: '#f59e0b', description: null },
      { name: 'Diseño editorial', order: 2, dependsOn: [], color: '#fbbf24', description: null },
      { name: 'Corrección', order: 3, dependsOn: [], color: '#fcd34d', description: null },
      { name: 'Impresión / Entrega', order: 4, dependsOn: [], color: '#fde68a', description: null },
    ],
  },
]

// ─── Plan ─────────────────────────────────────────────────────────────────────

export const MOCK_PLAN: OrgPlan = {
  id: 'pro', name: 'Pro',
  maxProjects: null, maxStorageGB: 50, usedStorageGB: 4.2,
  maxClients: null, price: 29, billingCycle: 'monthly',
}

// ─── Integrations ─────────────────────────────────────────────────────────────

export const RAW_INTEGRATIONS: Integration[] = [
  { id: 'int-slack', type: 'slack', name: 'Slack', connected: true, config: { workspace: 'Mi Agencia', channel: '#proyectos' }, connectedAt: '2025-02-01T00:00:00Z' },
  { id: 'int-figma', type: 'figma', name: 'Figma', connected: false, config: {}, connectedAt: null },
  { id: 'int-gdrive', type: 'google_drive', name: 'Google Drive', connected: false, config: {}, connectedAt: null },
  { id: 'int-zapier', type: 'zapier', name: 'Zapier', connected: false, config: {}, connectedAt: null },
]

// ─── Shifted exports ──────────────────────────────────────────────────────────
// Every date above is written relative to the dataset's authored "today"
// (see mocks/dateShift.ts). We shift them all here, once, so every consumer
// of these named exports transparently gets dates anchored to the real
// current date — the demo never looks stale.

export const MOCK_CLIENT = deepShiftDates(RAW_CLIENT)
export const MOCK_CLIENT_2 = deepShiftDates(RAW_CLIENT_2)
export const MOCK_CLIENT_3 = deepShiftDates(RAW_CLIENT_3)
export const ALL_CLIENTS = [MOCK_CLIENT, MOCK_CLIENT_2, MOCK_CLIENT_3]
export const MOCK_PROJECTS = deepShiftDates(RAW_PROJECTS)
export const MOCK_INVOICES = deepShiftDates(RAW_INVOICES)
export const MOCK_NOTIFICATIONS = deepShiftDates(RAW_NOTIFICATIONS)
export const MOCK_TEMPLATES = deepShiftDates(RAW_TEMPLATES)
export const MOCK_INTEGRATIONS = deepShiftDates(RAW_INTEGRATIONS)
