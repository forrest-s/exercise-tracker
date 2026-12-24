import { Outlet } from 'react-router'
import SectionNav from '../SectionNav'
import { useUser } from '../../context/UserContext'

const links = [['Profile', '/profile'], ['New', '/profile/user'], ['All', '/profile/workouts']]

export default function Profile() {
  const { user } = useUser()

  return (
    <div className='pt-16 w-full flex flex-col items-center'>
      <SectionNav links={links} className='bg-sky-300' />
      <h1 className='text-sky-500 py-2 font-bold'>Welcome @{user.username}!</h1>
      <Outlet />
    </div>
  )
}
