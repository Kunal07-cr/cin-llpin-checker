import { expect, it } from 'vitest'
import { detectIdentifierType, normalizeIdentifier, validateBatch, validateIdentifier } from '../services/validation'

it.each([
  ['AAA1234','LLPIN'], ['LAA-1234','LLPIN'], ['aa1-1234','LLPIN'],
  ['AAA_1234','LLPIN'], ['X17110MH1973PLC019786','CIN'],
  ['L17110MH1973PLC01978','CIN'], ['ABCDEFGHIJKLMNOPQRSTU','UNKNOWN'],
  ['hello','UNKNOWN'], ['','UNKNOWN'],
])('routes %s to %s', (raw, type) => {
  expect(detectIdentifierType(raw)).toBe(type)
})
it('keeps internal whitespace and avoids Unicode expansions', () => {
  expect(normalizeIdentifier('  a ß-1  ')).toBe('A ß-1')
  expect(validateIdentifier('aß-1234').formatValid).toBe(false)
})
it('distinguishes empty single input and empty batches', () => {
  expect(validateIdentifier(' ').issues[0]?.code).toBe('EMPTY_INPUT')
  expect(validateBatch(' \r\n\n')).toEqual([])
})
it('keeps first occurrence and source lines across mixed line endings', () => {
  const rows = validateBatch(' aaa-1234 \r\n\r\nAAA-1234\r?\naaa-1234\nU72200KA2015OPC082047')
  expect(rows.map(r => [r.lineNumber, r.duplicateOfLine, r.status])).toEqual([
    [1, null, 'VALID'], [3, 1, 'VALID'], [4, null, 'INVALID'],
    [5, 1, 'VALID'], [6, null, 'VALID'],
  ])
})
it('processes 10,000 entries without dropping duplicates', () => {
  const rows = validateBatch('ABC-0012\n'.repeat(10000))
  expect(rows).toHaveLength(10000)
  expect(rows[9999]?.duplicateOfLine).toBe(1)
})
