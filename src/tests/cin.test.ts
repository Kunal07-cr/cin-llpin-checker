import { expect, it } from 'vitest'
import { validateCIN } from '../services/validation'

const example = 'L17110MH1973PLC019786'
it('decodes each segment while preserving raw text and leading zeros', () => {
  const raw = '  ' + example.toLowerCase() + '\t'
  expect(validateCIN(raw, 2026)).toMatchObject({
    originalInput: raw, normalizedInput: example, identifierType: 'CIN',
    status: 'VALID', formatValid: true, issues: [], registryVerification: 'NOT_PERFORMED',
    details: { listingStatus: 'LISTED', industryCode: '17110', stateName: 'Maharashtra',
      incorporationYear: 1973, companyTypeCode: 'PLC', ownership: 'Indian non-government',
      registrationNumber: '019786' },
  })
})

it.each([
  ['X17110MH1973PLC019786', 'INVALID_LISTING_STATUS', 1],
  ['L17@10MH1973PLC019786', 'INVALID_INDUSTRY_CODE', 4],
  ['L17110M11973PLC019786', 'INVALID_STATE_FORMAT', 8],
  ['L17110MH19A3PLC019786', 'INVALID_YEAR_FORMAT', 11],
  ['L17110MH0000PLC019786', 'INVALID_YEAR', 9],
  ['L17110MH2027PLC019786', 'FUTURE_YEAR', 9],
  ['L17110MH1973P C019786', 'INVALID_COMPANY_TYPE_FORMAT', 14],
  ['L17110MH1973PLC01978O', 'INVALID_REGISTRATION_NUMBER', 21],
] as const)('pinpoints errors in %s', (raw, code, position) => {
  const row = validateCIN(raw, 2026)
  expect(row.status).toBe('INVALID')
  expect(row.issues[0]).toMatchObject({ code, position, severity: 'ERROR' })
})
it.each(['', '   ', example.slice(1), example + '0'])('does not decode shifted fields %s', raw => {
  expect(validateCIN(raw)).toMatchObject({ status: 'INVALID', details: null,
    issues: [{ code: raw.trim() ? 'INVALID_LENGTH' : 'EMPTY_INPUT' }] })
})
it.each(['PLC','PTC','NPL','OPC','FTC','FLC','SGC','GOI','GAP','GAT','ULL','ULT'])(
  'recognises %s', code => {
    const row = validateCIN(`U00001KA2026${code}000001`, 2026)
    expect(row.status).toBe('VALID')
    expect(row.details?.companyType).toBeTruthy()
    expect(row.details?.industryCode).toBe('00001')
  })
it('accepts a historical CIN', () => {
  expect(validateCIN('U99999RJ1881PTC001084').status).toBe('VALID')
})
it.each(['L17110ZZ1973PLC019786','L17110MH1973XYZ019786','L17110MH1973OPC019786',
  'L17110MH1500PLC019786'])('separates warnings from errors in %s', raw => {
  expect(validateCIN(raw)).toMatchObject({ status: 'NEEDS_REVIEW', formatValid: true,
    issues: [{ severity: 'WARNING' }] })
})
it('keeps multiple findings and gives errors priority', () => {
  const row = validateCIN('X17A10ZZ2099P1C01978A', 2026)
  expect(row.issues).toHaveLength(6)
  expect(row.formatValid).toBe(false)
  expect(row.status).toBe('INVALID')
})
