import { NavLink } from 'react-router'

const look = isActive =>
  `min-h-11 px-4 rounded-lg inline-flex items-center ${isActive ? 'bg-pencil text-desk font-semibold' : 'bg-tab'}`

// buttons that filter a list. options is a list of [value, label]
export function FilterTabs({ label, options, value, onChange }) {
  return (
    <div role='group' aria-label={label} className='flex flex-wrap gap-2'>
      {options.map(([option, text]) => (
        <button key={option} className={look(option === value)} aria-pressed={option === value} onClick={() => onChange(option)}>{text}</button>
      ))}
    </div>
  )
}

// the same look for links between pages. links is a list of [path, label]
export function LinkTabs({ label, links }) {
  return (
    <nav aria-label={label} className='flex flex-wrap gap-2'>
      {links.map(([to, text]) => <NavLink key={to} to={to} end className={({ isActive }) => look(isActive)}>{text}</NavLink>)}
    </nav>
  )
}
