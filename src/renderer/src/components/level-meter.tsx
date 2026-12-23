import { Meter } from 'react-aria-components'
import styles from './level-meter.module.css'

interface LevelMeterProps {
  label: string
  value: number
}

export const LevelMeter = ({ label, value }: LevelMeterProps) => {
  return (
    <>
      <span className={styles.label}>{label}</span>
      <Meter className={styles.meter} aria-label={label} value={value} minValue={0} maxValue={1}>
        {({ percentage }) => (
          <div className={styles.track}>
            <div className={styles.fill} style={{ width: `${String(percentage)}%` }} />
          </div>
        )}
      </Meter>
    </>
  )
}
