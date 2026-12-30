import { expect, it } from 'vitest'
import {
  validateIdentifier,
  validateLines,
  validateCIN,
  validateBatch,
} from '../services/validation'
import { csvCell, toCSV, columns, validText } from '../utils/export'
import { visibleText } from '../utils/identifier'

// Published fixtures and sources are listed in RESEARCH.md. No directory lookups.
it.each([
  ['L17110MH1973PLC019786', 'Maharashtra', 1973, 'PLC'],
  ['L22210MH1995PLC084781', 'Maharashtra', 1995, 'PLC'],
  ['L85110KA1981PLC013115', 'Karnataka', 1981, 'PLC'],
  ['U72900KA2003PTC033028', 'Karnataka', 2003, 'PTC'],
  ['U85110PN1993PLC145950', 'Maharashtra', 1993, 'PLC'],
  ['U73100CH2012PTC033644', 'Chandigarh', 2012, 'PTC'],
  ['L29120TZ1960PLC000351', 'Tamil Nadu', 1960, 'PLC'],
  ['U74999LH2021GOI011282', 'Ladakh', 2021, 'GOI'],
  ['U72200KA2015OPC082047', 'Karnataka', 2015, 'OPC'],
] as const)(
  'decodes published CIN %s without asserting registration',
  (id, stateName, incorporationYear, companyTypeCode) => {
    expect(validateIdentifier(id)).toMatchObject({
      status: 'VALID',
      registryVerification: 'NOT_PERFORMED',
      details: {
        stateName,
        stateCode: id.slice(6, 8),
        incorporationYear,
        companyTypeCode,
        registrationNumber: id.slice(15),
        listingStatus: id.startsWith('U') ? 'UNLISTED' : 'LISTED',
      },
    })
  },
)
const labels = {
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CT: 'Chhattisgarh',
  DD: 'Daman and Diu',
  DL: 'Delhi',
  DN: 'Dadra and Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu and Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LD: 'Lakshadweep',
  LH: 'Ladakh',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OR: 'Odisha',
  PB: 'Punjab',
  PN: 'Maharashtra',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TG: 'Telangana',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  TZ: 'Tamil Nadu',
  UP: 'Uttar Pradesh',
  UR: 'Uttarakhand',
  WB: 'West Bengal',
}
it.each(Object.entries(labels))(
  'retains jurisdiction %s',
  (stateCode, stateName) => {
    expect(
      validateCIN('U12345' + stateCode + '2015PLC012345').details,
    ).toMatchObject({ stateCode, stateName })
  },
)
it.each([
  ['PLC', 'Public limited', 'Indian non-government'],
  ['PTC', 'Private limited', 'Indian non-government'],
  ['OPC', 'One Person', null],
  ['GOI', 'Government', 'Central government'],
  ['SGC', 'Government', 'State government'],
  ['NPL', 'Non-profit', null],
  ['FLC', 'Public limited foreign', 'Foreign'],
  ['FTC', 'Private limited foreign', 'Foreign'],
  ['ULL', 'Public company with unlimited', null],
  ['ULT', 'Private company with unlimited', null],
  ['GAP', 'Public guarantee', null],
  ['GAT', 'Private guarantee', null],
] as const)(
  'distinguishes class from ownership for %s',
  (code, label, ownership) => {
    expect(validateCIN('U12345MH2000' + code + '000001').details).toMatchObject(
      { companyType: expect.stringContaining(label), ownership },
    )
  },
)
it('finds independent errors within and across segments', () => {
  expect(
    validateIdentifier('U1O3!5MH1990PTC00000A').issues.map((i) => i.position),
  ).toEqual([3, 5, 21])
})
it.each([
  'AAA--1234',
  'AAA−1234',
  'AAA—1234',
  'ＡAA-0001',
  'Aß-1234',
  'AAA-1\u200b34',
  'AAA-1234 AAA-1234',
])('never silently repairs %s', (id) =>
  expect(validateIdentifier(id).formatValid).toBe(false),
)
it.each(['FLLPIN: ABC-0001', 'FCRN 1234'])(
  'routes labelled foreign input %s outside domestic formats',
  (id) => {
    expect(validateIdentifier(id).issues[0]?.code).toBe('UNSUPPORTED_FOREIGN')
  },
)
it.each(['AAA-0000', 'U00000PN1993PLC000000'])(
  'flags all-zero fields for review in %s',
  (id) => {
    expect(validateIdentifier(id)).toMatchObject({
      formatValid: true,
      status: 'NEEDS_REVIEW',
    })
  },
)
it('preserves blank line offsets and first occurrence across a yield', async () => {
  const lines = [' aab-0001 ', ...Array<string>(500).fill(''), 'AAB-0001']
  const rows = await validateLines(lines, 'Auto-detect')
  expect(rows).toEqual(validateBatch(lines.join('\r\n')))
  expect(rows[1]).toMatchObject({ duplicateOfLine: 1, lineNumber: 502 })
  expect((await validateLines(lines, 'CIN'))[0]?.formatValid).toBe(false)
})
it.each(['=1+1', ' +42', '-2', '@SUM(1)', '＝2', '＠a'])(
  'guards spreadsheet prefix %s',
  (v) => {
    expect(csvCell(v).startsWith('"\'')).toBe(true)
  },
)
it('escapes quotes, embedded controls and numeric strings without dropping lines', () => {
  expect(csvCell('a,"b"')).toBe('"a,""b"""')
  expect(visibleText('\t\u202e')).toBe('[U+0009][U+202E]')
  const rows = validateBatch(
    'U01234ZZ2000XYZ001234\nAAA-0001\n\naaa-0001\n=1+2',
  )
  const csv = toCSV(rows)
  expect(columns).toHaveLength(14)
  expect(csv.split('\r\n')).toHaveLength(5)
  for (const part of [
    "'01234",
    "'001234",
    "'=",
    'Duplicate of line 2',
    'Unknown company classification',
  ])
    expect(csv).toContain(part)
  expect(validText(rows)).toBe('U01234ZZ2000XYZ001234\nAAA-0001\nAAA-0001')
})
it('distinguishes two identifiers from a malformed single serial', () => {
  expect(
    validateIdentifier('AAA-1234, U85110PN1993PLC145950').issues[0]?.code,
  ).toBe('MULTIPLE_IDENTIFIERS')
  expect(
    validateIdentifier('AAA--1234').issues.some((i) =>
      i.message.includes('extra hyphens'),
    ),
  ).toBe(true)
  expect(validateIdentifier('AAA-12').issues.at(-1)).toMatchObject({
    position: 5,
    endPosition: 6,
  })
})
