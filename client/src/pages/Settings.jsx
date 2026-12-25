import Screen from '../components/Screen'
import { FilterTabs } from '../components/Tabs'
import { useTheme } from '../theme'
import { changeUnits, units } from '../units'

const themes = [['device', 'Match device'], ['light', 'Light'], ['dark', 'Dark']]
const unitChoices = [['us', 'Pounds and miles'], ['metric', 'Kilograms and kilometers']]

export default function Settings() {
  const [theme, changeTheme] = useTheme()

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
    </Screen>
  )
}
