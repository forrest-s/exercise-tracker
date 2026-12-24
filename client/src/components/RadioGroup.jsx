// options is a list of [value, label]
export default function RadioGroup({ name, options, value, onChange, className }) {
  return (
    <div role='radiogroup' className={className}>
      {options.map(([option, label]) => (
        <label key={option} className='flex items-center gap-1'>
          <input
            type='radio'
            className='radio radio-xs radio-info'
            name={name}
            value={option}
            checked={value === option}
            onChange={() => onChange(option)}
          />
          {label}
        </label>
      ))}
    </div>
  )
}
