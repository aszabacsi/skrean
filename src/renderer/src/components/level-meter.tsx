import { Meter } from 'react-aria-components'

interface LevelMeterProps {
  label: string
  value: number
}

export const LevelMeter = ({ label, value }: LevelMeterProps) => {
  return (
    <Meter className="react-aria-Meter level" aria-label={label} value={value} minValue={0} maxValue={1}>
      {({ percentage }) => (
        <div className="meter-track">
          <div className="meter-fill" style={{ width: `${String(percentage)}%` }} />
        </div>
      )}
    </Meter>
  )
}
