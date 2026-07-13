import { describe, it, expect } from 'vitest'
import { ROLE_CAPABILITIES } from '../capabilities'

describe('Permission system — ROLE_CAPABILITIES', () => {
  // ─── Agent capabilities ────────────────────────────────────────────────────

  describe('agent', () => {
    const agent = ROLE_CAPABILITIES.agent

    it('can edit the timeline', () => {
      expect(agent.canEditTimeline).toBe(true)
    })

    it('can add, delete and reorder phases', () => {
      expect(agent.canAddPhase).toBe(true)
      expect(agent.canDeletePhase).toBe(true)
      expect(agent.canReorderPhases).toBe(true)
    })

    it('can submit and upload deliveries', () => {
      expect(agent.canSubmitDelivery).toBe(true)
      expect(agent.canUploadDeliveryVersion).toBe(true)
    })

    it('cannot approve deliveries (that is the client role)', () => {
      expect(agent.canApproveDelivery).toBe(false)
    })

    it('can view clients and billing', () => {
      expect(agent.canViewClientList).toBe(true)
      expect(agent.canViewBilling).toBe(true)
    })

    it('can resolve comments and see internal notes', () => {
      expect(agent.canResolveComment).toBe(true)
      expect(agent.canSeeInternalNotes).toBe(true)
    })
  })

  // ─── Client capabilities ──────────────────────────────────────────────────

  describe('client', () => {
    const client = ROLE_CAPABILITIES.client

    it('cannot edit the timeline', () => {
      expect(client.canEditTimeline).toBe(false)
    })

    it('cannot add, delete or reorder phases', () => {
      expect(client.canAddPhase).toBe(false)
      expect(client.canDeletePhase).toBe(false)
      expect(client.canReorderPhases).toBe(false)
    })

    it('can approve deliveries and request revisions', () => {
      expect(client.canApproveDelivery).toBe(true)
      expect(client.canRequestRevision).toBe(true)
    })

    it('cannot submit or upload deliveries', () => {
      expect(client.canSubmitDelivery).toBe(false)
      expect(client.canUploadDeliveryVersion).toBe(false)
    })

    it('has no access to client list or billing', () => {
      expect(client.canViewClientList).toBe(false)
      expect(client.canViewBilling).toBe(false)
      expect(client.canCreateClient).toBe(false)
    })

    it('can leave comments but not resolve them', () => {
      expect(client.canLeaveComment).toBe(true)
      expect(client.canResolveComment).toBe(false)
    })

    it('cannot see internal notes', () => {
      expect(client.canSeeInternalNotes).toBe(false)
    })
  })

  // ─── Role symmetry / exhaustiveness ──────────────────────────────────────

  describe('capability map completeness', () => {
    it('agent and client have the same capability keys', () => {
      const agentKeys = Object.keys(ROLE_CAPABILITIES.agent).sort()
      const clientKeys = Object.keys(ROLE_CAPABILITIES.client).sort()
      expect(agentKeys).toEqual(clientKeys)
    })

    it('all capability values are booleans', () => {
      for (const role of ['agent', 'client'] as const) {
        for (const [key, value] of Object.entries(ROLE_CAPABILITIES[role])) {
          expect(typeof value, `${role}.${key} should be boolean`).toBe('boolean')
        }
      }
    })
  })
})
