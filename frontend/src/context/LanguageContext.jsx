import { createContext, useCallback, useContext, useState } from 'react'
import { TRANSLATIONS } from '../i18n/translations'

const STORAGE_KEY = 'milkcast_lang'
const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (key, fallback) => TRANSLATIONS.en[key] ?? fallback ?? key,
})

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      return saved === 'kn' ? 'kn' : 'en'
    } catch {
      return 'en'
    }
  })

  const setLang = useCallback((nextLang) => {
    const normalized = nextLang === 'kn' ? 'kn' : 'en'
    setLangState(normalized)
    try {
      window.localStorage.setItem(STORAGE_KEY, normalized)
    } catch {
      // ignore storage failure in restricted environments
    }
  }, [])

  const t = useCallback(
    (key, fallback) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? fallback ?? key,
    [lang]
  )

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
