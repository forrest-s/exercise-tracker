import { errorText } from '../api'

export function ErrorMessage({ error }) {
  return error && <p role='alert' className='alert alert-error'>{errorText(error)}</p>
}

// what to show while a query has no data
export function QueryStatus({ query }) {
  return query.error ? <ErrorMessage error={query.error} /> : <p>loading</p>
}
