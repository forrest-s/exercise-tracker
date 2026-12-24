import { Link } from 'react-router'

// the rounded menu under the top bar, links is a list of [label, path]
export default function SectionNav({ links, className }) {
  return (
    <nav className={`${className} w-5/12 rounded-full p-2 flex justify-around`}>
      {links.map(([label, to]) => (
        <Link key={to} className='text-slate-700 border-current btn btn-outline btn-sm rounded-full' to={to}>{label}</Link>
      ))}
    </nav>
  )
}
