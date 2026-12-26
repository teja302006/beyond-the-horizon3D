interface OdometerProps {
  value: string
  className?: string
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

export default function Odometer({ value, className = '' }: OdometerProps) {
  const chars = value.split('')
  return (
    <span className={`odo ${className}`} aria-label={value}>
      {chars.map((ch, i) => {
        const isDigit = ch >= '0' && ch <= '9'
        if (!isDigit) {
          return (
            <span key={`s-${i}`} className="odo__static" aria-hidden="true">
              {ch}
            </span>
          )
        }
        const idx = Number(ch)
        return (
          <span key={`d-${i}`} className="odo__col" aria-hidden="true">
            <span
              className="odo__strip"
              style={{
                transform: `translate3d(0, ${-idx}em, 0)`,
                transitionDelay: `${i * 35}ms`,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}
