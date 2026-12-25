import { Link } from 'react-router'
import Screen from '../components/Screen'

export default function NotFound() {
  return (
    <Screen top={<h1>There is no page here</h1>}>
      <p>The link may be old, or the address may have a typo.</p>
      <Link to='/' className='button button-action self-start'>Go to home</Link>
    </Screen>
  )
}
