import { MoonIcon, SunIcon } from '@heroicons/react/24/outline'
import { changeTheme, useIsDark } from '../theme'

// shows what it changes to
export default function ThemeButton() {
  const isDark = useIsDark()
  const Icon = isDark ? SunIcon : MoonIcon

  return (
    <button
      className='size-11 shrink-0 flex items-center justify-center text-pencil-dim'
      aria-label={isDark ? 'Use light colors' : 'Use dark colors'}
      title={isDark ? 'Use light colors' : 'Use dark colors'}
      onClick={() => changeTheme(isDark ? 'light' : 'dark')}
    >
      <Icon className='size-6' aria-hidden='true' />
    </button>
  )
}
