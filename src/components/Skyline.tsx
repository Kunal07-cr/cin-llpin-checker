// Project a grid onto each side of a tower. The lower edges meet the panel.
function Tower({
  x,
  y,
  left,
  right,
  depth = 24,
  step = 10,
}: {
  x: number
  y: number
  left: number
  right: number
  depth?: number
  step?: number
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke="currentColor"
      strokeWidth=".9"
    >
      {[-left, right].map((w) => {
        const h = w > 0 ? depth * 0.81 : depth
        const cols = Math.round(Math.abs(w) / step)
        return (
          <g key={w}>
            <path
              d={`M0 0L${w} ${h}V300H0Z`}
              fill={w > 0 ? 'url(#shade)' : 'url(#face)'}
            />
            {Array.from({ length: cols - 1 }, (_, i) => {
              const t = (i + 1) / cols
              return (
                <path
                  key={i}
                  strokeWidth={i % 3 === 0 ? 1.5 : 0.7}
                  d={`M${w * t} ${h * t}V300`}
                />
              )
            })}
            {Array.from({ length: 24 }, (_, i) => (
              <path
                key={i}
                strokeWidth={i % 5 === 0 ? 1.3 : 0.65}
                d={`M0 ${i * 11 + 5}l${w} ${h * (1 - i / 34)}`}
              />
            ))}
          </g>
        )
      })}
    </g>
  )
}
export default function Skyline() {
  return (
    <svg aria-hidden="true" viewBox="0 0 590 270" className="sky">
      <defs>
        <linearGradient id="face" x2="0" y2="100%">
          <stop stopColor="var(--glass)" />
          <stop offset="1" stopColor="var(--tint)" />
        </linearGradient>
        <linearGradient id="shade" x2="95%" y2="40%">
          <stop stopColor="var(--tint)" />
          <stop offset="1" stopColor="var(--glass)" />
        </linearGradient>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="590" height="270" fill="url(#dots)" opacity=".5" />
      <g fill="none" stroke="currentColor" opacity=".65">
        <path
          strokeDasharray="4 5"
          d="M0 124H580M0 67H590M92 36V270M286 9V270M515 15V270"
        />
        <path d="M0 205 555 18M180 0l410 160M172 100l375 144M35 183h553" />
      </g>
      <g opacity=".44">
        <Tower x={85} y={156} left={26} right={32} />
        <Tower x={540} y={92} left={60} right={39} />
        <Tower x={222} y={116} left={39} right={45} />
      </g>
      <Tower x={322} y={29} left={78} right={57} depth={31} step={8} />
      <Tower x={188} y={88} left={52} right={68} depth={21} step={8} />
      <Tower x={431} y={79} left={65} right={49} depth={26} step={7} />
      <Tower x={122} y={182} left={46} right={64} depth={19} />
      <Tower x={281} y={153} left={50} right={52} depth={18} />
      <Tower x={498} y={171} left={71} right={48} depth={21} />
    </svg>
  )
}
