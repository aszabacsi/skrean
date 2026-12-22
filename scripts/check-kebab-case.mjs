import { readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const roots = ['src', 'tests']
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+)+$/
const failures = []

const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry)) {
        failures.push(relative('.', path))
      }
      walk(path)
      continue
    }
    if (!kebab.test(entry)) failures.push(relative('.', path))
  }
}

for (const root of roots) walk(root)

if (failures.length > 0) {
  console.error('Source and test files must use kebab-case:')
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}
