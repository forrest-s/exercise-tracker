import { errorText } from '../api'

export function ErrorMessage({ error, text }) {
  return (error || text) && (
    <p role='alert' className='rounded-lg bg-red-100 text-red-900 px-4 py-3'>{text || errorText(error)}</p>
  )
}

// what to show while a query has no data
export function QueryStatus({ query }) {
  return query.error ? <ErrorMessage error={query.error} /> : <p role='status'>Loading…</p>
}
