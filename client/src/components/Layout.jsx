import { NavLink, Outlet } from 'react-router'
import { ArrowTrendingUpIcon, CalendarDaysIcon, ChatBubbleLeftIcon, HomeIcon, PlusIcon } from '@heroicons/react/24/outline'
import { useUser } from '../context/UserContext'

const links = [
  ['Home', '/', HomeIcon],
  ['Workouts', '/workouts', CalendarDaysIcon],
  ['Log', '/log', PlusIcon],
  ['Progress', '/progress', ArrowTrendingUpIcon],
  ['Community', '/community', ChatBubbleLeftIcon]
]

// a bar along the bottom on phones, along the top on wider screens
export default function Layout() {
  const { token, logout } = useUser()

  return (
    <div className={`min-h-dvh flex flex-col ${token ? 'pb-19 md:pb-0' : ''}`}>
      {token && (
        <nav className='fixed bottom-0 inset-x-0 z-10 bg-bar md:static' aria-label='Main'>
          <div className='flex md:max-w-3xl md:mx-auto md:px-5 md:gap-6 pb-[env(safe-area-inset-bottom)]'>
            {links.map(([label, to, Icon]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex-1 md:flex-none min-h-17 md:min-h-14 flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 text-sm max-[22rem]:text-xs md:text-base ${isActive ? 'text-action font-semibold' : 'text-pencil-dim'}`}
              >
                <Icon className='size-6 md:size-5' aria-hidden='true' />
                {label}
              </NavLink>
            ))}
            <NavLink to='/settings' className={({ isActive }) => `hidden md:flex ml-auto button-plain ${isActive ? 'text-action' : 'text-pencil-dim'}`}>Settings</NavLink>
            <button className='hidden md:flex button-plain text-pencil-dim' onClick={logout}>Log out</button>
          </div>
        </nav>
      )}
      <Outlet />
    </div>
  )
}
