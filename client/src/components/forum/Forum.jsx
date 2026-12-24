import { Outlet } from 'react-router'
import SectionNav from '../SectionNav'
import { useUser } from '../../context/UserContext'

const links = [['Forum', '/forum'], ['Share', '/forum/share'], ['All', '/forum/public']]

export default function Forum() {
  const { user } = useUser()

  return (
    <div className='pt-16 w-full flex flex-col items-center'>
      <SectionNav links={links} className='bg-emerald-300' />
      <h1 className='text-emerald-500 py-2 font-bold'>Hello @{user.username}!</h1>
      <Outlet />
    </div>
  )
}
