import { useSyncExternalStore } from 'react'

// 'light' or 'dark' when the user has picked one, or 'device' to follow the device.
// index.html applies a saved choice before the first paint, and index.css has the colors.
const root = document.documentElement
const deviceIsDark = matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set()

// colors the browser's own bars around the page, and tells the components
function themeChanged() {
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor
  listeners.forEach(listener => listener())
}

export function watchTheme() {
  themeChanged()
  deviceIsDark.addEventListener('change', themeChanged)
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function changeTheme(next) {
  if (next === 'device') {
    localStorage.removeItem('theme')
    delete root.dataset.theme
  }
  else {
    localStorage.setItem('theme', next)
    root.dataset.theme = next
  }
  themeChanged()
}

const getTheme = () => root.dataset.theme ?? 'device'
export const useTheme = () => useSyncExternalStore(subscribe, getTheme)
export const useIsDark = () =>
  useSyncExternalStore(subscribe, () => getTheme() === 'dark' || (getTheme() === 'device' && deviceIsDark.matches))
