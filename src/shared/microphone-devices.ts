export interface ListedMicrophone {
  kind: string
  deviceId: string
  label: string
}

export const uniqueMicrophones = <T extends ListedMicrophone>(devices: T[]): T[] => {
  const seen = new Set<string>()
  return devices.filter((device) => {
    if (device.kind !== 'audioinput' || !device.deviceId || seen.has(device.deviceId)) return false
    seen.add(device.deviceId)
    return true
  })
}

export const sameMicrophones = (left: ListedMicrophone[], right: ListedMicrophone[]): boolean => {
  if (left.length !== right.length) return false
  return left.every((device, index) => {
    const other = right.at(index)
    return device.deviceId === other?.deviceId && device.label === other.label
  })
}
