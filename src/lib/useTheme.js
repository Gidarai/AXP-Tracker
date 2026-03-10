import { useState, useEffect } from 'react'

function getStorageKey(userId) {
  return userId ? `axp-theme-${userId}` : 'axp-theme'
}

export function useTheme(userId) {
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem(getStorageKey(userId))
    return saved || 'dark'
  })

  useEffect(() => {
    // Re-read from storage when userId changes (login/logout)
    const saved = localStorage.getItem(getStorageKey(userId))
    if (saved) setThemeState(saved)
  }, [userId])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(getStorageKey(userId), theme)
  }, [theme, userId])

  const toggleTheme = () => {
    setThemeState((t) => (t === 'dark' ? 'light' : 'dark'))
  }

  return { theme, toggleTheme }
}
