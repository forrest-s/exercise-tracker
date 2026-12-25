import Screen from '../components/Screen'
import { FilterTabs } from '../components/Tabs'
import { useUser } from '../context/UserContext'
import { isApple, isInstalled, useInstall } from '../install'
import { changeTheme, useTheme } from '../theme'
import { changeUnits, units } from '../units'

const themes = [['device', 'Match device'], ['light', 'Light'], ['dark', 'Dark']]
const unitChoices = [['us', 'Pounds and miles'], ['metric', 'Kilograms and kilometers']]

export default function Settings() {
  const { user, logout } = useUser()
  const theme = useTheme()
  const install = useInstall()

  return (
    <Screen
      top={
        <>
          <h1>Settings</h1>
          <p className='text-pencil-dim'>These are remembered in this browser.</p>
        </>
      }
    >
      <section className='flex flex-col gap-3'>
        <h2>Theme</h2>
        <FilterTabs label='Theme' options={themes} value={theme} onChange={changeTheme} onPaper />
      </section>
      <section className='mt-2 flex flex-col gap-3'>
        <h2>Units</h2>
        <FilterTabs label='Units' options={unitChoices} value={units.id} onChange={changeUnits} onPaper />
        <p className='text-pencil-dim'>Workouts you saved before are converted too.</p>
      </section>
      {!isInstalled() && (
        <section className='mt-2 flex flex-col gap-3'>
          <h2>Install the app</h2>
          <p className='text-pencil-dim'>It gets its own icon, fills the screen, and opens without a connection.</p>
          {install && <button className='button button-action self-start' onClick={install}>Install</button>}
          {!install && (isApple()
            ? <p>Tap Share in Safari, then Add to Home Screen. You need to log in once more there.</p>
            : <p>Open your browser’s menu, then choose Install or Add to Home screen.</p>)}
        </section>
      )}
      <section className='mt-2 flex flex-col gap-1'>
        <h2>Account</h2>
        <p className='text-pencil-dim wrap-anywhere'>Logged in as {user.username}</p>
        <button className='button-plain text-correction self-start' onClick={logout}>Log out</button>
      </section>
      <p className='mt-2 text-sm text-pencil-dim'>
        The exercise list is made from the English exercises of <a className='underline' href='https://wger.de'>wger</a> and
        its contributors, used under <a className='underline' href='https://creativecommons.org/licenses/by-sa/4.0/'>CC BY-SA 4.0</a>
        {' '}and <a className='underline' href='https://creativecommons.org/licenses/by-sa/3.0/'>CC BY-SA 3.0</a>.
      </p>
    </Screen>
  )
}
