import type { BatchRow, ValidationResult } from '../types/validation.js'
import {
  detectIdentifierType,
  normalizeIdentifier,
} from '../utils/identifier.js'
import { result } from '../utils/result.js'
import { indiaYear, validateCIN } from './validateCIN.js'
import { validateLLPIN } from './validateLLPIN.js'

export { detectIdentifierType, normalizeIdentifier, validateCIN, validateLLPIN }

export function validateIdentifier(
  raw: string,
  year = indiaYear(),
): ValidationResult {
  if (/^(?:FLLPIN|FCRN)\b/.test(normalizeIdentifier(raw)))
    return result(raw, 'UNKNOWN', null, [
      {
        code: 'UNSUPPORTED_FOREIGN',
        severity: 'ERROR',
        message:
          'Foreign registrations are outside this checker. Use MCA Master Data for FLLPIN or FCRN.',
      },
    ])
  const parts = normalizeIdentifier(raw).split(/[\s,;]+/)
  if (
    parts.length > 1 &&
    parts.every((p) =>
      /^(?:[A-Z]{3}-[0-9]{4}|[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6})$/.test(
        p,
      ),
    )
  )
    return result(raw, 'UNKNOWN', null, [
      {
        code: 'MULTIPLE_IDENTIFIERS',
        severity: 'ERROR',
        message:
          'Multiple identifiers on this line. Put each identifier on its own line using Shift + Enter.',
      },
    ])
  switch (detectIdentifierType(raw)) {
    case 'CIN':
      return validateCIN(raw, year)
    case 'LLPIN':
      return validateLLPIN(raw)
    default:
      return result(raw, 'UNKNOWN', null, [
        {
          code: 'UNKNOWN_IDENTIFIER',
          severity: 'ERROR',
          message:
            'Use one domestic identifier per line. Expected a 21-character CIN starting with L or U, or three letters, a hyphen and four digits. Foreign identifiers are unsupported.',
        },
      ])
  }
}

type Mode = 'Auto-detect' | 'CIN' | 'LLPIN'

// Both paths use the same row parser and first-occurrence map.
function makeParser(year: number, mode: Mode) {
  const first = new Map<string, number>()
  return (raw: string, lineNumber: number): BatchRow => {
    const row =
      mode === 'CIN'
        ? validateCIN(raw, year)
        : mode === 'LLPIN'
          ? validateLLPIN(raw)
          : validateIdentifier(raw, year)
    const duplicateOfLine = first.get(row.normalizedInput) ?? null
    if (duplicateOfLine === null) first.set(row.normalizedInput, lineNumber)
    return {
      ...row,
      lineNumber,
      isDuplicate: duplicateOfLine !== null,
      duplicateOfLine,
    }
  }
}
export function validateBatch(text: string, year = indiaYear()): BatchRow[] {
  const parse = makeParser(year, 'Auto-detect')
  const rows: BatchRow[] = []
  text.split(/\r\n|\r|\n/).forEach((line, i) => {
    if (line.trim()) rows.push(parse(line, i + 1))
  })
  return rows
}
export async function validateLines(
  lines: string[],
  mode: Mode,
  year = indiaYear(),
) {
  const parse = makeParser(year, mode)
  const rows: BatchRow[] = []
  for (const [i, raw] of lines.entries()) {
    if (i && i % 500 === 0)
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
    if (raw.trim()) rows.push(parse(raw, i + 1))
  }
  return rows
}
