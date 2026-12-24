import { Link, Outlet } from 'react-router'
import { useUser } from '../context/UserContext'

export default function Layout() {
  const { token, logout } = useUser()

  return (
    <>
      {token && (
        <nav className='navbar fixed z-10 w-full justify-evenly shadow-lg bg-neutral text-neutral-content'>
          <Link className='btn btn-outline' to='/profile'>Profile</Link>
          <Link className='btn btn-outline' to='/forum'>Forum</Link>
          <Link className='btn btn-ghost' to='/' onClick={logout}>Logout</Link>
        </nav>
      )}
      <Outlet />
    </>
  )
}
