export default function Tags({ category, subcategory }) {
  return (
    <span className='flex gap-2 text-xs font-semibold'>
      <span className='bg-purple-200 text-purple-900 px-2.5 py-0.5 rounded-sm'>{category}</span>
      <span className='bg-pink-200 text-pink-900 px-2.5 py-0.5 rounded-sm'>{subcategory}</span>
    </span>
  )
}
