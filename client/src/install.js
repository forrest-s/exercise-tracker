import { useSyncExternalStore } from 'react'

// Chrome and Edge tell when the app can be installed, and let a button do it. Safari never does
let offer = null
const listeners = new Set()

function setOffer(next) {
  offer = next
  listeners.forEach(listener => listener())
}

export function watchInstall() {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    setOffer(event)
  })
  window.addEventListener('appinstalled', () => setOffer(null))
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
// iPads say they are Macs, but Macs have no touch screen
export const isApple = () => /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

// a function that asks the user to install the app, or null when the browser can't
export function useInstall() {
  const event = useSyncExternalStore(subscribe, () => offer)
  if (!event) return null
  return async () => {
    await event.prompt()
    // it can only be used once
    setOffer(null)
  }
}
