import { Button, Label, ListBox, ListBoxItem, Popover, Select, SelectValue } from 'react-aria-components'

interface FieldSelectProps {
  label: string
  value: string
  disabled?: boolean
  options: { id: string; label: string }[]
  onChange: (value: string) => void
}

export const FieldSelect = ({ label, value, disabled, options, onChange }: FieldSelectProps) => {
  return (
    <Select
      className="react-aria-Select field"
      value={value}
      isDisabled={disabled}
      onChange={(key) => {
        if (key != null) onChange(String(key))
      }}
    >
      <Label>{label}</Label>
      <Button>
        <SelectValue />
      </Button>
      <Popover>
        <ListBox>
          {options.map((option) => (
            <ListBoxItem key={option.id} id={option.id}>
              {option.label}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </Select>
  )
}
