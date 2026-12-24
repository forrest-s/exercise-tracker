import { useId } from 'react'

// an underlined input whose label moves up when it has focus or a value
export default function FloatingInput({ label, className, ...props }) {
  const id = useId()

  return (
    <span className={`relative z-0 mb-6 ${className}`}>
      <input
        {...props}
        id={id}
        placeholder=' '
        className='peer block py-2.5 w-full text-sm text-white bg-transparent border-b-2 border-gray-300 appearance-none focus:outline-hidden focus:border-blue-400'
      />
      <label
        htmlFor={id}
        className='absolute text-sm text-gray-400 duration-300 -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:text-blue-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6'
      >
        {label}
      </label>
    </span>
  )
}
