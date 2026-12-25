import { NavLink } from 'react-router'

const look = (isActive, onPaper) =>
  `min-h-11 px-4 rounded-lg inline-flex items-center ${isActive ? 'bg-pencil text-desk font-semibold' : onPaper ? 'bg-ink-pale' : 'bg-tab'}`

// buttons that filter a list. options is a list of [value, label], and onPaper is for below the top of a page
export function FilterTabs({ label, options, value, onChange, onPaper }) {
  return (
    <div role='group' aria-label={label} className='flex flex-wrap gap-2'>
      {options.map(([option, text]) => (
        <button key={option} className={look(option === value, onPaper)} aria-pressed={option === value} onClick={() => onChange(option)}>{text}</button>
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
