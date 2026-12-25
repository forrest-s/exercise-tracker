import { clock, platesPerSide } from '../lifts'
import { units } from '../units'

const STEEL = 'var(--color-steel)'
const [RED, BLUE, YELLOW, GREEN, WHITE] = ['#ff7a6e', '#3f8cff', '#ffc93c', '#3dbe7b', '#f4f6fa']
// the color and height of every plate, in the colors gyms use for them
const plateLooks = {
  us: { 45: [BLUE, 1], 35: [YELLOW, .84], 25: [GREEN, .7], 10: [WHITE, .52], 5: [RED, .42], 2.5: [STEEL, .34] },
  metric: { 25: [RED, 1], 20: [BLUE, 1], 15: [YELLOW, .84], 10: [GREEN, .7], 5: [WHITE, .52], 2.5: [RED, .42], 1.25: [STEEL, .34] }
}[units.id]
const isPale = color => color === WHITE || color === YELLOW

// weights converted from other units can have decimals that don't fit in a picture
const shortWeight = weight => Math.round(weight * 10) / 10

function Svg({ width, height, className, label, children }) {
  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} role='img' aria-label={label} fill='none' strokeLinecap='round' strokeLinejoin='round'>
      {children}
    </svg>
  )
}

// plates from x outwards. direction is 1 to the right, -1 to the left
function Plates({ plates, x, direction, height, width, gap }) {
  const widths = plates.map(plate => plateLooks[plate][1] >= .7 ? width : width * .7)
  return plates.map((plate, index) => {
    const [color, size] = plateLooks[plate]
    const offset = widths.slice(0, index).reduce((sum, each) => sum + each + gap, 0)
    return (
      <rect
        key={index}
        x={direction > 0 ? x + offset : x - offset - widths[index]}
        y={height * (1 - size) / 2 + 1}
        width={widths[index]}
        height={height * size - 2}
        rx={width / 5}
        fill={color}
        stroke={isPale(color) ? 'var(--color-outline)' : 'none'}
        strokeWidth='1.5'
      />
    )
  })
}

function Barbell({ weight, small, ...props }) {
  const { plates } = platesPerSide(weight)
  const label = `Barbell, ${weight} ${units.weightName}`
  if (small) {
    const width = 16 + Math.max(1, plates.length) * 11
    return (
      <Svg {...props} width={width} height={36} label={label}>
        <path d={`M1 18H${width - 1}`} stroke={STEEL} strokeWidth='4' />
        <Plates plates={plates} x={8} direction={1} height={36} width={9} gap={2} />
      </Svg>
    )
  }
  // heavy lifts get thinner plates so they still fit on the bar
  const plateWidth = Math.min(21, 105 / Math.max(1, plates.length) - 3)
  return (
    <Svg {...props} width={350} height={132} label={label}>
      <path d='M4 66H346' stroke={STEEL} strokeWidth='8' />
      <Plates plates={plates} x={112} direction={-1} height={132} width={plateWidth} gap={3} />
      <Plates plates={plates} x={238} direction={1} height={132} width={plateWidth} gap={3} />
    </Svg>
  )
}

function Dumbbell({ weight, small, ...props }) {
  // heavier dumbbells have bigger heads
  const size = .55 + Math.min(1, weight / units.bigDumbbell) * .45
  const height = small ? 36 : 132
  const width = small ? 56 : 300
  const head = small ? 9 : 44
  const middle = height / 2
  const big = height * size - 2
  const little = big * .72
  const inner = small ? 11 : 62
  return (
    <Svg {...props} width={width} height={height} label={`Dumbbell, ${weight} ${units.weightName}`}>
      <path d={`M4 ${middle}H${width - 4}`} stroke={STEEL} strokeWidth={small ? 4 : 12} />
      {[inner, width - inner - head].map((x, side) => (
        <g key={x} fill='#3f8cff'>
          <rect x={x} y={middle - big / 2} width={head} height={big} rx={small ? 2 : 6} />
          <rect
            x={side ? x + head + 2 : x - head * .4 - 2}
            y={middle - little / 2}
            width={head * .4}
            height={little}
            rx={small ? 1.5 : 5}
          />
          {!small && <PlateNumber x={x + head / 2} y={middle}>{shortWeight(weight)}</PlateNumber>}
        </g>
      ))}
    </Svg>
  )
}

function PlateNumber({ x, y, size = 24, children }) {
  return (
    <text x={x} y={y} fill='#10203f' fontFamily='var(--font-display)' fontWeight='700' fontSize={String(children).length > 3 ? size * .75 : size} textAnchor='middle' dominantBaseline='central'>
      {children}
    </text>
  )
}

function Kettlebell({ weight, small, ...props }) {
  return (
    <Svg {...props} width={120} height={132} label={`Kettlebell, ${weight} ${units.weightName}`}>
      <path d='M36 62C22 12 40 10 60 10S98 12 84 62' stroke={STEEL} strokeWidth='13' />
      <path d='M34 124C4 100 16 48 60 48S116 100 86 124Z' fill='#3dbe7b' />
      {!small && <PlateNumber x={60} y={90} size={34}>{shortWeight(weight)}</PlateNumber>}
    </Svg>
  )
}

const SLABS = 10

// a weight stack, filled up to the pin
function Machine({ weight, small, ...props }) {
  const lifted = Math.min(SLABS, Math.max(1, Math.round(weight / units.slab)))
  return (
    <Svg {...props} width={small ? 90 : 190} height={132} label={`Machine, ${weight} ${units.weightName}`}>
      <path d='M45 2V12' stroke={STEEL} strokeWidth='6' />
      {Array.from({ length: SLABS }, (_, index) => (
        <rect key={index} x='6' y={12 + index * 12} width='78' height='10' rx='2' fill={index < lifted ? '#ffc93c' : 'var(--color-slab)'} stroke={index < lifted ? 'var(--color-outline)' : 'none'} />
      ))}
      {!small && (
        <>
          <path d={`M84 ${lifted * 12 + 5}H104`} stroke='#ff7a6e' strokeWidth='6' />
          <text x='114' y={Math.min(112, lifted * 12 + 5)} fill='var(--color-pencil)' fontFamily='var(--font-display)' fontWeight='700' fontSize='34' dominantBaseline='central'>{shortWeight(weight)}</text>
        </>
      )}
    </Svg>
  )
}

const TALLY_ROW = 25
const lean = [0, 1.6, -1, 1.3]

// one stroke per rep, in groups of five
export function Tally({ reps, small, ...props }) {
  const most = small ? 15 : 100
  const count = Math.min(Math.max(0, Math.round(reps)), most)
  const groups = Math.ceil(count / 5)
  const perRow = TALLY_ROW / 5
  const groupWidth = 42
  const rows = Math.max(1, Math.ceil(groups / perRow))
  const extra = reps > most ? 34 : 0
  const lastGroup = count % 5 || 5
  const lastWidth = lastGroup === 5 ? 34 : lastGroup * 8 + 2
  const width = count === 0 ? 12 : rows > 1 ? perRow * groupWidth : (groups - 1) * groupWidth + lastWidth + 6 + extra
  return (
    <Svg {...props} width={width} height={rows * 36} label={`${reps} reps`}>
      <g stroke='var(--color-ink)' strokeWidth='2.8'>
        {Array.from({ length: count }, (_, rep) => {
          const group = Math.floor(rep / 5)
          const x = group % perRow * groupWidth + 6
          const y = Math.floor(group / perRow) * 36
          const stroke = rep % 5
          return stroke === 4
            ? <path key={rep} d={`M${x - 3} ${y + 27}L${x + 28} ${y + 9}`} />
            : <path key={rep} d={`M${x + stroke * 8 + lean[stroke]} ${y + 3}L${x + stroke * 8 - lean[stroke] / 2} ${y + 33}`} />
        })}
      </g>
      {extra > 0 && <text x={groups * groupWidth} y='19' fill='var(--color-ink)' fontFamily='var(--font-hand)' fontSize='18' dominantBaseline='central'>+{reps - count}</text>}
    </Svg>
  )
}

const ROUTE = 'var(--color-route)'
const MOST_DOTS = 15

// a winding line with a dot for every mile or kilometer, or for every 5 or more when it is long
function Route({ distance, small, ...props }) {
  const unit = [1, 5, 10, 25].find(each => distance / each <= MOST_DOTS) ?? distance / MOST_DOTS
  const steps = distance / unit
  const height = small ? 36 : 132
  const line = small ? 3 : 7
  // short routes are drawn to scale, the rest fill the width
  const full = (small ? 84 : 320) / steps
  const step = unit > 1 ? full : Math.min(small ? 20 : 95, full)
  const dot = Math.min(small ? 3.5 : 9, Math.max(line * .8, step * .3))
  const point = at => [line + dot + at * step, height / 2 + Math.sin(at * 3.3) * height * .3].map(each => each.toFixed(1))
  const points = Array.from({ length: Math.ceil(steps * 20) + 1 }, (_, index) => point(Math.min(steps, index / 20)).join(' '))
  return (
    <Svg {...props} width={steps * step + 2 * (line + dot)} height={height} label={`Route, ${distance} ${units.distanceName}`}>
      <path d={`M${points.join('L')}`} stroke={ROUTE} strokeWidth={line} />
      {Array.from({ length: Math.floor(steps) + 1 }, (_, index) => {
        const [cx, cy] = point(index)
        return <circle key={index} cx={cx} cy={cy} r={dot} fill={ROUTE} />
      })}
    </Svg>
  )
}

// fills up over an hour, with another ring inside it for every hour after that
function Ring({ seconds, small, ...props }) {
  const size = small ? 36 : 132
  const line = small ? 4.5 : 11
  const hours = Math.min(small ? 2 : 4, seconds / 3600)
  return (
    <Svg {...props} width={size} height={size} label={clock(seconds)}>
      {Array.from({ length: Math.max(1, Math.ceil(hours)) }, (_, index) => {
        const look = { cx: size / 2, cy: size / 2, r: size / 2 - line / 2 - index * line * 1.4 - 1, strokeWidth: line }
        const filled = Math.min(1, hours - index) * 100
        return (
          <g key={index}>
            <circle {...look} stroke='var(--color-slab)' />
            {filled > 0 && (
              <circle {...look} stroke={ROUTE} pathLength='100' strokeDasharray={`${filled} 100`} strokeLinecap='butt' transform={`rotate(-90 ${size / 2} ${size / 2})`} />
            )}
          </g>
        )
      })}
    </Svg>
  )
}

const pictures = { barbell: Barbell, dumbbell: Dumbbell, kettlebell: Kettlebell, machine: Machine }

// draws what was lifted. small ones go beside a workout in a list
export default function Picture({ kind, weight, reps, distance, seconds, small }) {
  const Drawing = weight > 0 && pictures[kind]
  const className = small ? 'h-9 w-auto max-w-28 shrink-0' : 'h-33 w-full max-w-sm mx-auto'
  if (kind === 'cardio') {
    return distance > 0
      ? <Route distance={distance} small={small} className={className} />
      : <Ring seconds={seconds} small={small} className={className} />
  }
  return Drawing
    ? <Drawing weight={weight} small={small} className={className} />
    : <Tally reps={reps} small={small} className={small ? className : 'h-26 my-3.5 w-full max-w-sm mx-auto'} />
}
