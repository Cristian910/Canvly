import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Combobox } from '../Combobox'

const OPTIONS = [
  { id: 'c1', label: 'Acme Corp', group: 'Empresas' },
  { id: 'c2', label: 'Beta Studio', group: 'Empresas' },
  { id: 'c3', label: 'Carlos García', group: 'Independientes' },
  { id: 'c4', label: 'Diana Morales', group: 'Independientes' },
]

function renderCombobox(overrides?: Partial<Parameters<typeof Combobox>[0]>) {
  const onChange = vi.fn()
  const utils = render(
    <Combobox
      options={OPTIONS}
      value={null}
      onChange={onChange}
      label="Cliente"
      placeholder="Buscar..."
      {...overrides}
    />
  )
  return { ...utils, onChange }
}

describe('Combobox', () => {
  // ─── ARIA attributes ────────────────────────────────────────────────────────

  describe('ARIA', () => {
    it('has correct role and aria-haspopup', () => {
      renderCombobox()
      const input = screen.getByRole('combobox')
      expect(input).toHaveAttribute('aria-haspopup', 'listbox')
      expect(input).toHaveAttribute('aria-autocomplete', 'list')
    })

    it('starts with aria-expanded="false"', () => {
      renderCombobox()
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false')
    })

    it('sets aria-expanded="true" when open', async () => {
      const user = userEvent.setup()
      renderCombobox()
      await user.click(screen.getByRole('combobox'))
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true')
    })

    it('associates input with listbox via aria-controls', async () => {
      const user = userEvent.setup()
      renderCombobox()
      await user.click(screen.getByRole('combobox'))
      const listboxId = screen.getByRole('combobox').getAttribute('aria-controls')
      expect(listboxId).toBeTruthy()
      expect(document.getElementById(listboxId!)).toBeInTheDocument()
    })

    it('options have role="option" and aria-selected', async () => {
      const user = userEvent.setup()
      renderCombobox()
      await user.click(screen.getByRole('combobox'))
      const options = screen.getAllByRole('option')
      expect(options.length).toBeGreaterThan(0)
      options.forEach((opt) => {
        expect(opt).toHaveAttribute('aria-selected')
      })
    })
  })

  // ─── Opening / closing ──────────────────────────────────────────────────────

  describe('open and close', () => {
    it('opens on focus', async () => {
      const user = userEvent.setup()
      renderCombobox()
      await user.tab()
      expect(screen.getByRole('listbox')).toBeInTheDocument()
    })

    it('closes with Escape (aria-expanded becomes false)', async () => {
      const user = userEvent.setup()
      renderCombobox()
      const input = screen.getByRole('combobox')
      await user.click(input)
      expect(input).toHaveAttribute('aria-expanded', 'true')
      await user.keyboard('{Escape}')
      // Check state via aria-expanded since AnimatePresence may keep DOM during exit animation
      expect(input).toHaveAttribute('aria-expanded', 'false')
      expect(document.activeElement).toBe(input)
    })
  })

  // ─── Keyboard navigation ────────────────────────────────────────────────────

  describe('keyboard navigation', () => {
    it('ArrowDown moves to first option', async () => {
      const user = userEvent.setup()
      renderCombobox()
      const input = screen.getByRole('combobox')
      await user.click(input)
      await user.keyboard('{ArrowDown}')
      expect(input).toHaveAttribute('aria-activedescendant', 'option-c1')
    })

    it('ArrowDown moves through options sequentially', async () => {
      const user = userEvent.setup()
      renderCombobox()
      await user.click(screen.getByRole('combobox'))
      await user.keyboard('{ArrowDown}')
      await user.keyboard('{ArrowDown}')
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', 'option-c2')
    })

    it('ArrowUp does not go below index 0', async () => {
      const user = userEvent.setup()
      renderCombobox()
      await user.click(screen.getByRole('combobox'))
      await user.keyboard('{ArrowDown}')
      await user.keyboard('{ArrowUp}')
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', 'option-c1')
    })

    it('Enter selects the active option and calls onChange', async () => {
      const user = userEvent.setup()
      const { onChange } = renderCombobox()
      await user.click(screen.getByRole('combobox'))
      await user.keyboard('{ArrowDown}')
      await user.keyboard('{Enter}')
      expect(onChange).toHaveBeenCalledWith('c1')
      // Listbox should close (state check)
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false')
    })

    it('Enter without active option does not call onChange', async () => {
      const user = userEvent.setup()
      const { onChange } = renderCombobox()
      await user.click(screen.getByRole('combobox'))
      await user.keyboard('{Enter}')
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  // ─── Filtering ──────────────────────────────────────────────────────────────

  describe('fuzzy filtering', () => {
    it('filters options as user types', async () => {
      const user = userEvent.setup()
      renderCombobox()
      await user.click(screen.getByRole('combobox'))
      await user.type(screen.getByRole('combobox'), 'acme')

      await waitFor(() => {
        const options = screen.getAllByRole('option')
        expect(options).toHaveLength(1)
        expect(options[0]).toHaveTextContent('Acme Corp')
      })
    })

    it('shows "Sin resultados" when no options match', async () => {
      const user = userEvent.setup()
      renderCombobox()
      await user.click(screen.getByRole('combobox'))
      await user.type(screen.getByRole('combobox'), 'zzzznotexist')

      await waitFor(() => {
        expect(screen.queryByRole('option')).not.toBeInTheDocument()
        expect(screen.getByText('Sin resultados')).toBeInTheDocument()
      })
    })
  })

  // ─── Mouse interaction ──────────────────────────────────────────────────────

  describe('mouse interaction', () => {
    it('mousedown on option selects it', async () => {
      const user = userEvent.setup()
      const { onChange } = renderCombobox()
      await user.click(screen.getByRole('combobox'))

      const option = screen.getAllByRole('option')[0]
      await user.pointer({ target: option, keys: '[MouseLeft>]' })
      expect(onChange).toHaveBeenCalledWith('c1')
    })
  })

  // ─── Disabled state ─────────────────────────────────────────────────────────

  describe('disabled', () => {
    it('does not open when disabled', async () => {
      const user = userEvent.setup()
      renderCombobox({ disabled: true })
      await user.click(screen.getByRole('combobox'))
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    })
  })
})
