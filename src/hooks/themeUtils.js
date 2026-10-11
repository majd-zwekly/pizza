export const THEME_KEY = 'pizza-theme'

export function getInitialTheme() {
    if (typeof window === 'undefined') return 'light'
    return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme) {
    document.documentElement.classList.toggle('dark-mode', theme === 'dark')
    document.documentElement.style.colorScheme = theme
}
