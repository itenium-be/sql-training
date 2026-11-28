import type { App } from 'vue'

const THEMES = ['devfest', 'terminal', 'synthwave', 'blueprint', 'brutalist']
const STORAGE = 'theme'

function storage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function resolveTheme(): string {
  const fromUrl = new URLSearchParams(window.location.search).get('theme')
  if (fromUrl === 'default') {
    storage()?.removeItem(STORAGE)
  } else if (fromUrl && THEMES.includes(fromUrl)) {
    storage()?.setItem(STORAGE, fromUrl)
    return fromUrl
  }
  const stored = storage()?.getItem(STORAGE)
  if (stored && THEMES.includes(stored)) {
    return stored
  }
  const configured = import.meta.env.VITE_THEME
  return configured && THEMES.includes(configured) ? configured : 'devfest'
}

export default function setup({ app }: { app: App }) {
  if (typeof window === 'undefined') {
    return
  }
  const theme = resolveTheme()
  document.documentElement.dataset.theme = theme
  app.config.globalProperties.$theme = theme
}
