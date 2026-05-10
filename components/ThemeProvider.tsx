'use client'
import { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'default' | 'ocean' | 'sunset' | 'forest'

interface ThemeContextType {
  theme: Theme
  setTheme: (t: Theme) => void
}

const ThemeContext = createContext<ThemeContextType>({ theme: 'default', setTheme: () => {} })

export const themes: Record<Theme, { label: string; primary: string; gradient: string; sidebar: string; accent: string }> = {
  default: { label: 'Emerald', primary: 'emerald', gradient: 'from-emerald-600 to-teal-700', sidebar: 'bg-white', accent: 'emerald' },
  ocean: { label: 'Ocean Blue', primary: 'blue', gradient: 'from-blue-600 to-indigo-700', sidebar: 'bg-slate-50', accent: 'blue' },
  sunset: { label: 'Sunset', primary: 'orange', gradient: 'from-orange-500 to-rose-600', sidebar: 'bg-orange-50', accent: 'orange' },
  forest: { label: 'Forest', primary: 'green', gradient: 'from-green-700 to-emerald-900', sidebar: 'bg-green-50', accent: 'green' },
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('default')

  useEffect(() => {
    const saved = localStorage.getItem('theme') as Theme
    if (saved && themes[saved]) {
      setThemeState(saved)
      document.documentElement.setAttribute('data-theme', saved)
    }
  }, [])

  const setTheme = (t: Theme) => {
    setThemeState(t)
    localStorage.setItem('theme', t)
    document.documentElement.setAttribute('data-theme', t)
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
