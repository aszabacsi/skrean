export const classNames = (...names: (string | false | null | undefined)[]): string => {
  return names.filter((name): name is string => Boolean(name)).join(' ')
}
