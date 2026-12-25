// the other half of service-worker.js
const isSupported = 'serviceWorker' in navigator && 'caches' in window

export function startOffline() {
  // only the built app has a service worker
  if (import.meta.env.PROD && isSupported) {
    navigator.serviceWorker.register('/sw.js').catch(err => console.error('The app won’t open offline:', err))
  }
}

// deletes the data that was saved for use without a connection
export const forgetOfflineData = () => isSupported ? caches.delete('data') : Promise.resolve()
