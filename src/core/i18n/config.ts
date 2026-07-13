import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import type { I18nNamespaces } from '@/types'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common'
    resources: I18nNamespaces
  }
}

const resources = {
  es: {
    common: {
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      edit: 'Editar',
      loading: 'Cargando...',
      error: { generic: 'Ocurrió un error inesperado', notFound: 'No encontrado' },
      roles: { agent: 'Agente', client: 'Cliente' },
    },
    timeline: {
      phase: { drag: 'Arrastrá para mover', resize: 'Arrastrá para cambiar duración', conflict: 'Conflicto detectado', snap: 'Fase ajustada al día más cercano', noPhases: 'Sin fases. Agregá una para comenzar.' },
      zoom: { day: 'Día', week: 'Semana', month: 'Mes', label: 'Vista' },
      contextMenu: { edit: 'Editar fase', duplicate: 'Duplicar fase', delete: 'Eliminar fase' },
    },
    clients: {
      search: { placeholder: 'Buscar cliente...', noResults: 'Sin resultados', loading: 'Buscando...' },
      count_one: '{{count}} cliente',
      count_other: '{{count}} clientes',
      addClient: 'Nuevo cliente',
    },
    deliveries: {
      status: { draft: 'Borrador', submitted: 'Enviada', in_review: 'En revisión', approved: 'Aprobada', rejected: 'Rechazada' },
      approvedBy: '{{clientName}} aprobó {{deliveryName}}',
      pendingCount_one: '{{count}} entrega pendiente',
      pendingCount_other: '{{count}} entregas pendientes',
      versionLabel: 'Versión {{version}}',
      approve: 'Aprobar entrega',
      requestRevision: 'Solicitar revisión',
    },
  },
  en: {
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      loading: 'Loading...',
      error: { generic: 'An unexpected error occurred', notFound: 'Not found' },
      roles: { agent: 'Agent', client: 'Client' },
    },
    timeline: {
      phase: { drag: 'Drag to move phase', resize: 'Drag to change duration', conflict: 'Conflict detected', snap: 'Phase snapped to nearest day', noPhases: 'No phases yet. Add one to get started.' },
      zoom: { day: 'Day', week: 'Week', month: 'Month', label: 'View' },
      contextMenu: { edit: 'Edit phase', duplicate: 'Duplicate phase', delete: 'Delete phase' },
    },
    clients: {
      search: { placeholder: 'Search client...', noResults: 'No results', loading: 'Searching...' },
      count_one: '{{count}} client',
      count_other: '{{count}} clients',
      addClient: 'New client',
    },
    deliveries: {
      status: { draft: 'Draft', submitted: 'Submitted', in_review: 'In review', approved: 'Approved', rejected: 'Rejected' },
      approvedBy: '{{clientName}} approved {{deliveryName}}',
      pendingCount_one: '{{count}} pending delivery',
      pendingCount_other: '{{count}} pending deliveries',
      versionLabel: 'Version {{version}}',
      approve: 'Approve delivery',
      requestRevision: 'Request revision',
    },
  },
}

const savedLocale =
  typeof localStorage !== 'undefined' ? localStorage.getItem('canvly-locale') : null

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLocale ?? 'es',
    fallbackLng: 'en',
    defaultNS: 'common',
    ns: ['common', 'timeline', 'clients', 'deliveries'],
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  })

export default i18n
