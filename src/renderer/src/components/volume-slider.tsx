import { Label, Slider, SliderThumb, SliderTrack } from 'react-aria-components'

interface VolumeSliderProps {
  label: string
  value: number
  disabled?: boolean
  onChange: (value: number) => void
}

export const VolumeSlider = ({ label, value, disabled, onChange }: VolumeSliderProps) => {
  return (
    <Slider<number>
      className="react-aria-Slider volume"
      minValue={0}
      maxValue={2}
      step={0.01}
      value={value}
      isDisabled={disabled}
      onChange={onChange}
    >
      <Label>{label}</Label>
      <SliderTrack>
        <SliderThumb />
      </SliderTrack>
    </Slider>
  )
}
