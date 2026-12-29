import type { BatchRow, ValidationResult } from '../types/validation.js'
import { detectIdentifierType, normalizeIdentifier } from '../utils/identifier.js'
import { result } from '../utils/result.js'
import { indiaYear, validateCIN } from './validateCIN.js'
import { validateLLPIN } from './validateLLPIN.js'

export { detectIdentifierType, normalizeIdentifier, validateCIN, validateLLPIN }

export function validateIdentifier(raw: string, year = indiaYear()): ValidationResult {
  switch (detectIdentifierType(raw)) {
    case 'CIN': return validateCIN(raw, year)
    case 'LLPIN': return validateLLPIN(raw)
    default: return result(raw, 'UNKNOWN', null, [{
      code: 'UNKNOWN_IDENTIFIER', severity: 'ERROR',
      message: 'Expected a 21-character CIN or an LLPIN such as AAA-1234.',
    }])
  }
}

export function validateBatch(text: string, year = indiaYear()): BatchRow[] {
  const firstLines = new Map<string, number>()
  const rows: BatchRow[] = []
  text.split(/\r\n|\r|\n/).forEach((raw, index) => {
    if (!raw.trim()) return
    const row = validateIdentifier(raw, year)
    const lineNumber = index + 1
    const duplicateOfLine = firstLines.get(row.normalizedInput) ?? null
    if (duplicateOfLine === null) firstLines.set(row.normalizedInput, lineNumber)
    rows.push({ ...row, lineNumber, duplicateOfLine, isDuplicate: duplicateOfLine !== null })
  })
  return rows
}
