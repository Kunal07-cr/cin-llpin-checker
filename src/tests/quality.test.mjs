import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
const css = readFileSync(
  new URL('../styles/index.css', import.meta.url),
  'utf8',
)
import { validateBatch, validateIdentifier } from '../services/validation'
function luminance(hex) {
  const values = hex
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722
}
it.each(['.app {', '.app.dark {'])(
  'checks core text contrast in %s',
  (selector) => {
    const block = css.split(selector)[1].split('}')[0]
    const get = (key) =>
      luminance(block.split('--' + key + ': #')[1].slice(0, 6))
    for (const fg of ['ink', 'blue', 'sub', 'green', 'red', 'warn']) {
      for (const bg of ['panel', 'base', 'soft']) {
        const a = get(fg),
          b = get(bg)
        expect(
          (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
          fg + ' / ' + bg,
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
  },
)
it('handles oversized input and repeated identical submissions', () => {
  expect(validateIdentifier('L17110' + 'X'.repeat(100000)).status).toBe(
    'INVALID',
  )
  const sample = 'aaa-1234\nAAA-1234\nL17110MH1973PLC019786'
  expect(validateBatch(sample)).toEqual(validateBatch(sample))
})
it('rejects hidden characters and formula-like text', () => {
  for (const value of ['AAA-12\u202e4', '=SUM(123)', '<img>', 'AA\u200b-0000'])
    expect(validateIdentifier(value).status).toBe('INVALID')
})
