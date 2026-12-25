import { errorText } from '../api'

export function ErrorMessage({ error, text }) {
  return (error || text) && (
    <p role='alert' className='rounded-lg bg-red-100 text-red-900 px-4 py-3'>{text || errorText(error)}</p>
  )
}

// what to show while a query has no data
export function QueryStatus({ query }) {
  if (query.error) return <ErrorMessage error={query.error} />
  // it asked once, and tries again with a connection
  const isOffline = query.fetchStatus === 'paused'
  return <p role='status'>{isOffline ? 'You’re offline. This loads when you have a connection.' : 'Loading…'}</p>
}
