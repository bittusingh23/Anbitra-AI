
import {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {

  const [theme, setTheme] = useState(() => {

    const savedTheme = localStorage.getItem('lumilearn-theme')

    return ['Light', 'Dark', 'System'].includes(savedTheme)
      ? savedTheme
      : 'Light'

  })

  useEffect(() => {

    const mediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)'
    )

    const applyTheme = () => {

      const isDark =
        theme === 'Dark' ||
        (theme === 'System' && mediaQuery.matches)

      document.documentElement.classList.toggle(
        'dark',
        isDark
      )

      document.documentElement.style.colorScheme =
        isDark ? 'dark' : 'light'

    }

    applyTheme()

    localStorage.setItem('lumilearn-theme', theme)

    mediaQuery.addEventListener('change', applyTheme)

    return () => {
      mediaQuery.removeEventListener('change', applyTheme)
    }

  }, [theme])

  return (

    <ThemeContext.Provider value={{ theme, setTheme }}>

      {children}

    </ThemeContext.Provider>

  )

}

export function useTheme() {

  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error(
      'useTheme must be used inside ThemeProvider'
    )
  }

  return context

}
