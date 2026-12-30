import type { BatchRow } from '../types/validation'
import { visibleText } from './identifier'

export const columns = [
  'Line number',
  'Original input',
  'Normalized identifier',
  'Entity type',
  'Format status',
  'Listing status',
  'State',
  'Incorporation year',
  'Company type',
  'Industry code',
  'Registration number',
  'Duplicate status',
  'Error messages',
  'Warnings',
]

export function validText(rows: BatchRow[]) {
  return rows
    .filter((row) => row.formatValid)
    .map((row) => row.normalizedInput)
    .join('\n')
}
export function csvCell(input: string | number | null) {
  const text = visibleText(String(input ?? ''))
  // Quoting alone does not neutralize formulas in spreadsheet applications.
  const guard = /^[\s\p{Cf}]*[=+@\-＝＋＠－]/u.test(text) || /^0\d+$/.test(text)
  return '"' + (guard ? "'" : '') + text.replaceAll('"', '""') + '"'
}
function records(rows: BatchRow[]) {
  return rows.map((r) => {
    const d = r.details,
      c = d?.kind === 'CIN' ? d : null
    const llp = d?.kind === 'LLPIN'
    const issues = (level: 'ERROR' | 'WARNING') =>
      r.issues
        .filter((i) => i.severity === level)
        .map((i) => i.message)
        .join(' | ')
    return [
      r.lineNumber,
      r.originalInput,
      r.normalizedInput,
      r.identifierType === 'CIN'
        ? 'Company'
        : r.identifierType === 'LLPIN'
          ? 'Limited Liability Partnership'
          : 'Unknown',
      r.formatValid ? 'Valid' : 'Invalid',
      llp ? 'Not applicable' : (c?.listingStatus ?? null),
      llp ? 'Not encoded in LLPIN' : (c?.stateName ?? c?.stateCode ?? null),
      llp ? 'Not encoded in LLPIN' : (c?.incorporationYear ?? null),
      llp ? 'Not applicable' : (c?.companyType ?? c?.companyTypeCode ?? null),
      c?.industryCode ?? null,
      c?.registrationNumber ?? null,
      r.isDuplicate ? 'Duplicate of line ' + r.duplicateOfLine : 'No',
      issues('ERROR'),
      issues('WARNING'),
    ]
      .map(csvCell)
      .join(',')
  })
}
export function toCSV(rows: BatchRow[]) {
  return '\uFEFF' + [columns.join(','), ...records(rows)].join('\r\n')
}
export function downloadCSV(rows: BatchRow[]) {
  const url = URL.createObjectURL(
    new Blob([toCSV(rows)], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'identifier-checks.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
