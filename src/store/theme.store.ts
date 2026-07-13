import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ThemeStore {
  dark: boolean
  toggle: () => void
  setDark: (dark: boolean) => void
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      dark: false,
      toggle: () =>
        set((s) => {
          const next = !s.dark
          if (next) document.documentElement.classList.add('dark')
          else document.documentElement.classList.remove('dark')
          return { dark: next }
        }),
      setDark: (dark) => {
        if (dark) document.documentElement.classList.add('dark')
        else document.documentElement.classList.remove('dark')
        set({ dark })
      },
    }),
    {
      name: 'canvly-theme',
      onRehydrateStorage: () => (state) => {
        if (state?.dark) document.documentElement.classList.add('dark')
      },
    }
  )
)
