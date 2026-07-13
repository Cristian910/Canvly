export type UserRole = 'agent' | 'client'

export interface Capabilities {
  // Timeline
  canEditTimeline: boolean
  canAddPhase: boolean
  canDeletePhase: boolean
  canReorderPhases: boolean
  // Deliveries
  canSubmitDelivery: boolean
  canApproveDelivery: boolean
  canRequestRevision: boolean
  canUploadDeliveryVersion: boolean
  // Clients & billing
  canViewClientList: boolean
  canCreateClient: boolean
  canViewBilling: boolean
  canEditProjectSettings: boolean
  canManageInvoices: boolean
  // Feedback
  canLeaveComment: boolean
  canResolveComment: boolean
  canSeeInternalNotes: boolean
  // Templates
  canManageTemplates: boolean
  // Integrations
  canManageIntegrations: boolean
  // Calendar
  canViewCalendar: boolean
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: UserRole
  avatarUrl: string | null
  projectAccess: string[] | 'all'
  plan?: 'free' | 'pro' | 'agency'
}
