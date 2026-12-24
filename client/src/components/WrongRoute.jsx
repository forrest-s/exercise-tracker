import { Link } from 'react-router'

export default function WrongRoute() {
  return (
    <div className='pt-20 text-center'>
      <h1>Wrong Route</h1>
      <p>Click on profile home to go back</p>
      <Link to='/profile' className='btn btn-info'>Profile Home</Link>
    </div>
  )
}
