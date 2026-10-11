import { useEffect, useMemo, useState } from 'react'
import { applyTheme, getInitialTheme } from './themeUtils.js'
import ThemeContext from './ThemeContext.js'

function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(getInitialTheme)

    useEffect(() => {
        applyTheme(theme)
        window.localStorage.setItem('pizza-theme', theme)
    }, [theme])

    const value = useMemo(() => ({
        theme,
        toggleTheme: () => setTheme((current) => current === 'dark' ? 'light' : 'dark'),
    }), [theme])

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export default ThemeProvider
