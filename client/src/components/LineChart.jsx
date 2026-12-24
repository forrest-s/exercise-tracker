import { useEffect, useRef, useState } from 'react'
import { shortDay } from '../dates'
import { clock } from '../lifts'
import { axisTicks } from '../progress'

const HEIGHT = 230
const TOP = 30
const BOTTOM = 28
const RIGHT = 14
const CHARACTER = 7.5
// with more points than this the dots would run together
const MOST_DOTS = 40

function useWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, width]
}

// one value over time. points is a list of { date, value }, from old to new, and best is one of them.
// Touching the chart, or the arrow keys, pick a point to read
export default function LineChart({ points, best, measure }) {
  const [ref, width] = useWidth()
  const [picked, setPicked] = useState(null)

  const { format, isLowerBetter } = measure
  // the best point is the lowest one then, so its label goes below it
  const bottom = isLowerBetter ? BOTTOM + 20 : BOTTOM
  const ticks = axisTicks(points.map(each => each.value), measure)
  // the unit is in the text above, so the axis only needs the number
  const tickLabels = ticks.map(tick => measure.isTime ? clock(tick) : tick.toLocaleString('en-US'))
  const left = Math.max(...tickLabels.map(each => each.length)) * CHARACTER + 10

  const times = points.map(each => Date.parse(each.date))
  const [start, end] = [times[0], times.at(-1)]
  const xOf = time => end === start ? (left + width - RIGHT) / 2 : left + 6 + (time - start) / (end - start) * (width - RIGHT - left - 6)
  const yOf = value => TOP + (ticks.at(-1) - value) / (ticks.at(-1) - ticks[0]) * (HEIGHT - TOP - bottom)
  const spots = points.map((each, index) => ({ ...each, x: xOf(times[index]), y: yOf(each.value) }))
  const bestSpot = spots[points.indexOf(best)]
  const shown = spots[picked ?? points.length - 1]

  function pickNearest(event) {
    const x = event.clientX - ref.current.getBoundingClientRect().left
    const distances = spots.map(each => Math.abs(each.x - x))
    // the newest of those on the same day
    setPicked(distances.lastIndexOf(Math.min(...distances)))
  }

  function pickWithKeys(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    setPicked(Math.min(points.length - 1, Math.max(0, (picked ?? points.length - 1) + step)))
  }

  return (
    <div>
      <p aria-live='polite'>
        <span className='written text-2xl font-bold mr-1'>{format(shown.value)}</span>{' '}
        <span className='text-pencil-dim'>{picked === null ? 'latest, ' : ''}{shortDay(shown.date)}</span>
      </p>
      <div
        ref={ref}
        className='touch-pan-y select-none rounded-lg'
        style={{ height: HEIGHT }}
        tabIndex={0}
        role='group'
        aria-label={`${measure.label} over time. Best ${format(best.value)} on ${shortDay(best.date)}. Use the arrow keys to read each point.`}
        onPointerDown={pickNearest}
        onPointerMove={pickNearest}
        onPointerLeave={() => setPicked(null)}
        onKeyDown={pickWithKeys}
        onBlur={() => setPicked(null)}
      >
        {width > 0 && (
          <svg width={width} height={HEIGHT} fill='none' aria-hidden='true' className='text-sm'>
            {ticks.map((tick, index) => (
              <g key={tick}>
                <path d={`M${left} ${yOf(tick)}H${width}`} stroke='var(--color-rule)' strokeOpacity='.6' />
                <text x={left - 8} y={yOf(tick)} fill='var(--color-pencil-dim)' textAnchor='end' dominantBaseline='central'>{tickLabels[index]}</text>
              </g>
            ))}
            {end === start
              ? <text x={xOf(start)} y={HEIGHT - 6} fill='var(--color-pencil-dim)' textAnchor='middle'>{shortDay(points[0].date)}</text>
              : (
                <>
                  <text x={left} y={HEIGHT - 6} fill='var(--color-pencil-dim)'>{shortDay(points[0].date)}</text>
                  <text x={width} y={HEIGHT - 6} fill='var(--color-pencil-dim)' textAnchor='end'>{shortDay(points.at(-1).date)}</text>
                </>
              )}
            {picked !== null && <path d={`M${shown.x} ${TOP - 6}V${HEIGHT - bottom}`} stroke='var(--color-pencil-dim)' />}
            <path d={`M${spots.map(({ x, y }) => `${x} ${y}`).join('L')}`} stroke='var(--color-action)' strokeWidth='2' strokeLinejoin='round' strokeLinecap='round' />
            {spots
              .filter(each => spots.length <= MOST_DOTS || each === shown)
              .map((each, index) => <circle key={index} cx={each.x} cy={each.y} r='4' fill='var(--color-action)' stroke='var(--color-paper)' strokeWidth='2' />)}
            <circle cx={bestSpot.x} cy={bestSpot.y} r='6.5' fill='var(--color-paper)' stroke='var(--color-action)' strokeWidth='3' />
            <text
              x={Math.min(width - 16, Math.max(left + 16, bestSpot.x))}
              y={bestSpot.y + (isLowerBetter ? 22 : -14)}
              fill='var(--color-pencil)'
              fontWeight='600'
              textAnchor='middle'
              stroke='var(--color-paper)'
              strokeWidth='4'
              paintOrder='stroke'
            >
              Best
            </text>
            {picked !== null && <circle cx={shown.x} cy={shown.y} r='6' fill='var(--color-action)' stroke='var(--color-paper)' strokeWidth='2' />}
          </svg>
        )}
      </div>
    </div>
  )
}
