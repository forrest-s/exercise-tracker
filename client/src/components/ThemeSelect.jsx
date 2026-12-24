import { useTheme } from '../theme'

export default function ThemeSelect() {
  const [theme, changeTheme] = useTheme()

  return (
    <label>
      <span className='max-[22rem]:sr-only'>Theme </span>
      <select className='min-h-11 bg-desk text-pencil font-semibold' value={theme} onChange={event => changeTheme(event.target.value)}>
        <option value='device'>Match device</option>
        <option value='light'>Light</option>
        <option value='dark'>Dark</option>
      </select>
    </label>
  )
}
