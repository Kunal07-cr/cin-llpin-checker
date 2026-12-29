import { expect, it } from 'vitest'
import { validateLLPIN } from '../services/validation'

it('preserves the serial and does not invent registry fields', () => {
  expect(validateLLPIN('  aaa-0001 ')).toMatchObject({
    status: 'VALID', normalizedInput: 'AAA-0001', registryVerification: 'NOT_PERFORMED',
    details: { prefix: 'AAA', sequence: '0001', listingStatus: 'NOT_APPLICABLE',
      stateName: null, companyType: null, incorporationYear: null },
  })
})
it.each(['AAA-1234','ZZZ-9999','LAA-0002'])('accepts %s as format only', id => {
  expect(validateLLPIN(id).formatValid).toBe(true)
})
it.each([
  ['', 'EMPTY_INPUT'], ['   ', 'EMPTY_INPUT'], ['AAA1234', 'MISSING_HYPHEN'],
  ['AAA–1234', 'INVALID_SEPARATOR'], ['AAA_1234', 'INVALID_SEPARATOR'],
  ['A1A-1234', 'INVALID_LLP_PREFIX'], ['AA-1234', 'INVALID_LLP_PREFIX'],
  ['AAA-12', 'INVALID_LENGTH'], ['AAA-12345', 'INVALID_LLP_SEQUENCE'],
  ['AAA-12@4','INVALID_LLP_SEQUENCE'], ['A A-1234','INVALID_LLP_PREFIX'],
  ['AAA-１２３４','INVALID_LLP_SEQUENCE'], ['AAA-12 4','INVALID_LLP_SEQUENCE'],
])('rejects %s with %s', (raw, code) => {
  const row = validateLLPIN(raw)
  expect(row.status).toBe('INVALID')
  expect(row.issues.map(issue => issue.code)).toContain(code)
})
it('keeps the real separator when a prefix letter was replaced by a hyphen', () => {
  expect(validateLLPIN('A-A-1234').issues).toMatchObject([
    { code: 'INVALID_LLP_PREFIX', position: 2 },
  ])
})
it('reports a misplaced hyphen even when total length is correct', () => {
  expect(validateLLPIN('AA-12345').issues.map(i => i.code)).toContain('INVALID_SEPARATOR')
})
