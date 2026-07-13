// ─── Domain Types ─────────────────────────────────────────────────────────────

export type ProjectStatus = 'draft' | 'active' | 'in_review' | 'completed' | 'archived'
export type PhaseStatus = 'pending' | 'in_progress' | 'blocked' | 'completed'
export type DeliveryStatus = 'draft' | 'submitted' | 'in_review' | 'approved' | 'rejected'
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'revision_requested'
export type NotificationType =
  | 'delivery_uploaded'
  | 'delivery_approved'
  | 'delivery_revision_requested'
  | 'comment_added'
  | 'phase_completed'
  | 'project_invite'

export interface Client {
  id: string
  name: string
  email: string
  company: string | null
  avatarUrl: string | null
  locale: string
  currency: string
  createdAt: string
}

export interface Phase {
  id: string
  projectId: string
  name: string
  status: PhaseStatus
  startDate: string
  endDate: string
  order: number
  dependsOn: string[]          // Phase IDs — cascade move when ancestor moves
  color: string
  description: string | null
}

export interface DeliveryVersion {
  id: string
  deliveryId: string
  version: number
  fileUrl: string
  fileType: 'image' | 'pdf' | 'video' | 'other'
  thumbnailUrl: string | null
  uploadedAt: string
  uploadedBy: string
  fileName: string
  fileSizeBytes: number
}

export interface CommentReply {
  id: string
  commentId: string
  authorId: string
  authorName: string
  authorRole: 'agent' | 'client'
  content: string
  createdAt: string
}

export interface DeliveryComment {
  id: string
  deliveryId: string
  versionId: string
  authorId: string
  authorName: string
  authorRole: 'agent' | 'client'
  content: string
  position: { x: number; y: number } | null   // normalized 0-1 coords
  createdAt: string
  resolvedAt: string | null
  resolvedBy: string | null
  replies: CommentReply[]
}

export interface ApprovalSignature {
  approvedAt: string
  approvedBy: string
  approverName: string
  approverRole: 'client' | 'agent'
  ipAddress: string           // logged for audit trail
  userAgent: string
}

export interface Delivery {
  id: string
  projectId: string
  phaseId: string
  name: string
  status: DeliveryStatus
  approvalStatus: ApprovalStatus
  currentVersion: DeliveryVersion
  versions: DeliveryVersion[]
  comments: DeliveryComment[]
  dueDate: string | null
  approvedAt: string | null
  approvedBy: string | null
  signature: ApprovalSignature | null
}

export interface ProjectTemplate {
  id: string
  name: string
  description: string
  phases: Omit<Phase, 'id' | 'projectId' | 'startDate' | 'endDate' | 'status'>[]
  createdAt: string
}

export interface Invoice {
  id: string
  projectId: string
  projectName: string
  clientName: string
  clientEmail: string
  amount: number
  currency: string
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
  issueDate: string
  dueDate: string
  paidAt: string | null
  items: InvoiceItem[]
  notes: string | null
}

export interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Notification {
  id: string
  type: NotificationType
  title: string
  body: string
  projectId: string | null
  projectName: string | null
  read: boolean
  createdAt: string
  actionUrl: string | null
}

export interface Integration {
  id: string
  type: 'slack' | 'figma' | 'google_drive' | 'zapier'
  name: string
  connected: boolean
  config: Record<string, string>
  connectedAt: string | null
}

export interface OrgPlan {
  id: 'free' | 'pro' | 'agency'
  name: string
  maxProjects: number | null     // null = unlimited
  maxStorageGB: number
  usedStorageGB: number
  maxClients: number | null
  price: number
  billingCycle: 'monthly' | 'yearly'
}

export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
  client: Client
  agentId: string
  phases: Phase[]
  deliveries: Delivery[]
  budget: number
  currency: string
  startDate: string
  endDate: string | null
  coverImageUrl: string | null
  templateId: string | null
  tags: string[]
  createdAt: string
  updatedAt: string
}
