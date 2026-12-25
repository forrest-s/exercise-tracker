import { Link, NavLink, Outlet } from 'react-router'
import { ArrowTrendingUpIcon, CalendarDaysIcon, ChatBubbleLeftIcon, Cog6ToothIcon, HomeIcon, PlusIcon } from '@heroicons/react/24/outline'
import ThemeButton from './ThemeButton'
import { useUser } from '../context/UserContext'

const links = [
  ['Home', '/', HomeIcon],
  ['Workouts', '/workouts', CalendarDaysIcon],
  ['Log', '/log', PlusIcon],
  ['Progress', '/progress', ArrowTrendingUpIcon],
  ['Community', '/community', ChatBubbleLeftIcon]
]

function SettingsLink() {
  return (
    <NavLink
      to='/settings'
      className={({ isActive }) => `size-11 shrink-0 flex items-center justify-center ${isActive ? 'text-action' : 'text-pencil-dim'}`}
      aria-label='Settings'
      title='Settings'
    >
      <Cog6ToothIcon className='size-6' aria-hidden='true' />
    </NavLink>
  )
}

// a bar along the bottom on phones, along the top on wider screens
export default function Layout() {
  const { token, user, logout } = useUser()

  return (
    <div className={`min-h-dvh flex flex-col pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] ${token ? 'pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0' : ''}`}>
      {/* wide screens have all of this in the bar below, once logged in */}
      <header className={`bg-bar pt-[env(safe-area-inset-top)] ${token ? 'md:hidden' : ''}`}>
        <div className='w-full max-w-3xl mx-auto pl-5 pr-2 md:pr-5 flex items-center min-h-12'>
          <Link to='/' className='mr-auto font-display font-semibold text-xl'>Exercise Tracker</Link>
          <ThemeButton />
          {token && <SettingsLink />}
        </div>
      </header>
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
            <div className='hidden md:flex items-center ml-auto'>
              <ThemeButton />
              <SettingsLink />
            </div>
            <button className='hidden md:flex button-plain text-pencil-dim' onClick={logout}>Log out</button>
          </div>
        </nav>
      )}
      {token && user.isDemo && (
        <div className='bg-tab'>
          <div className='w-full max-w-3xl mx-auto px-5 py-1 flex flex-wrap justify-between items-center gap-x-4'>
            <p>This is a demo, so nothing you do is saved.</p>
            <button className='button-plain text-action' onClick={logout}>Create an account</button>
          </div>
        </div>
      )}
      <Outlet />
    </div>
  )
}
