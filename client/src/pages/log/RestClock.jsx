import { useEffect, useState } from 'react'

const LONGEST = 60 * 60

// counts up from the last set
export default function RestClock({ since }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const seconds = Math.max(0, Math.floor((now - since) / 1000))
  if (seconds > LONGEST) return null
  return <span className='text-pencil-dim tabular-nums'>Rest {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
}
