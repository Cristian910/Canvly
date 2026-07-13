// ─── i18n Namespace Types ─────────────────────────────────────────────────────

export interface CommonNS {
  save: string
  cancel: string
  delete: string
  edit: string
  loading: string
  error: {
    generic: string
    notFound: string
  }
  roles: {
    agent: string
    client: string
  }
}

export interface TimelineNS {
  phase: {
    drag: string
    resize: string
    conflict: string
    snap: string
    noPhases: string
  }
  zoom: {
    day: string
    week: string
    month: string
    label: string
  }
  contextMenu: {
    edit: string
    duplicate: string
    delete: string
  }
}

export interface ClientsNS {
  search: {
    placeholder: string
    noResults: string
    loading: string
  }
  count_one: string
  count_other: string
  addClient: string
}

export interface DeliveriesNS {
  status: {
    draft: string
    submitted: string
    in_review: string
    approved: string
    rejected: string
  }
  approvedBy: string
  pendingCount_one: string
  pendingCount_other: string
  versionLabel: string
  approve: string
  requestRevision: string
}

export interface I18nNamespaces {
  common: CommonNS
  timeline: TimelineNS
  clients: ClientsNS
  deliveries: DeliveriesNS
}
