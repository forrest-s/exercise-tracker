import { useState } from 'react'

// 'light' or 'dark' when the user has picked one, or 'device' to follow the device.
// index.html applies a saved choice before the first paint, and index.css has the colors.
const root = document.documentElement

// colors the browser's own bars around the page
function colorBrowserBars() {
  const color = getComputedStyle(document.body).backgroundColor
  document.querySelector('meta[name=theme-color]').content = color
}

export function watchTheme() {
  colorBrowserBars()
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', colorBrowserBars)
}

export function useTheme() {
  const [theme, setTheme] = useState(root.dataset.theme ?? 'device')

  function changeTheme(next) {
    if (next === 'device') {
      localStorage.removeItem('theme')
      delete root.dataset.theme
    }
    else {
      localStorage.setItem('theme', next)
      root.dataset.theme = next
    }
    colorBrowserBars()
    setTheme(next)
  }
  return [theme, changeTheme]
}
