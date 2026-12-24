// a number to tap up and down, or type
export default function Stepper({ label, unit, value, step, onChange }) {
  const change = amount => onChange(String(Math.max(0, Math.round((Number(value || 0) + amount) * 100) / 100)))
  const button = 'w-12 max-[22rem]:w-8 min-h-14 shrink-0 rounded-md bg-ink-pale text-ink text-3xl leading-none'

  return (
    <div className='flex-1 min-w-0 flex items-center border-2 border-edge rounded-lg p-1 bg-field'>
      <button type='button' className={button} aria-label={`Less ${label}`} onClick={() => change(-step)}>−</button>
      <label className='flex-1 min-w-0 text-center'>
        <input
          className={`w-full text-center written font-bold ${String(value).length > 3 ? 'text-xl' : 'text-3xl'} h-9 leading-none bg-transparent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none`}
          type='number'
          inputMode='decimal'
          min='0'
          step='any'
          aria-label={label}
          value={value}
          onChange={event => onChange(event.target.value)}
          onFocus={event => event.target.select()}
          required
        />
        <span className='block text-sm leading-none text-pencil-dim'>{unit}</span>
      </label>
      <button type='button' className={button} aria-label={`More ${label}`} onClick={() => change(step)}>+</button>
    </div>
  )
}
