import type {
  LLPINDetails,
  ValidationError,
  ValidationResult,
} from '../types/validation.js'
import { normalizeIdentifier, visibleText } from '../utils/identifier.js'
import { result } from '../utils/result.js'

export function validateLLPIN(raw: string): ValidationResult<LLPINDetails> {
  const id = normalizeIdentifier(raw)
  const chars = Array.from(id)
  const issues: ValidationError[] = []
  const missing = /^[A-Z]{3}[0-9]{4}$/.test(id)
  if (missing) {
    issues.push({
      code: 'MISSING_HYPHEN',
      severity: 'ERROR',
      position: 4,
      message: `Insert a hyphen at position 4. Expected ${id.slice(0, 3)}-${id.slice(3)}.`,
    })
  } else if (chars.length !== 8) {
    issues.push({
      code: 'INVALID_LENGTH',
      severity: 'ERROR',
      message: `LLPIN requires 8 characters including the hyphen. Received ${chars.length}.`,
    })
  }

  const hyphen = chars[3] === '-' ? 3 : chars.indexOf('-')
  const split = hyphen < 0 ? 3 : hyphen
  const prefix = chars.slice(0, split)
  const sequence = chars.slice(split + 1)
  const prefixError = prefix.findIndex((c) => !/[A-Z]/.test(c))
  const sequenceError = sequence.findIndex((c) => !/[0-9]/.test(c))
  if (
    !missing &&
    hyphen < 0 &&
    chars.length !== 8 &&
    /^[A-Z]{3}[0-9]+$/.test(id)
  ) {
    issues.push({
      code: 'MISSING_HYPHEN',
      severity: 'ERROR',
      position: 4,
      message:
        'Insert a hyphen after the first three letters and check for exactly four digits.',
    })
  }
  if (!missing && (hyphen >= 0 || chars.length === 8)) {
    if (prefix.length !== 3 || prefixError >= 0) {
      issues.push({
        code: 'INVALID_LLP_PREFIX',
        severity: 'ERROR',
        position: prefixError < 0 ? 1 : prefixError + 1,
        endPosition:
          prefixError < 0 ? Math.max(1, prefix.length) : prefixError + 1,
        message: `Expected three letters before the hyphen. Received ${JSON.stringify(visibleText(prefix.join('')))}.`,
      })
    }
    if (chars[3] !== '-') {
      issues.push({
        code: 'INVALID_SEPARATOR',
        severity: 'ERROR',
        position: 4,
        message:
          'Use exactly one standard hyphen (-) at position 4, after the three letters.',
      })
    }
    if (sequence.length !== 4 || sequenceError >= 0) {
      issues.push({
        code: 'INVALID_LLP_SEQUENCE',
        severity: 'ERROR',
        position: split + 2 + Math.max(0, sequenceError),
        endPosition:
          sequenceError < 0
            ? Math.max(chars.length, split + 2)
            : split + 2 + sequenceError,
        message: sequence.includes('-')
          ? 'Remove extra hyphens. Use one hyphen followed by four digits.'
          : `Expected four digits after the hyphen. Received ${JSON.stringify(visibleText(sequence.join('')))}.`,
      })
    }
  }

  if (!issues.length && sequence.join('') === '0000')
    issues.push({
      code: 'PLACEHOLDER',
      severity: 'WARNING',
      position: 5,
      endPosition: 8,
      message:
        'All four digits are zero. Confirm this serial against the original.',
    })
  const details: LLPINDetails | null = issues.some(
    (issue) => issue.severity === 'ERROR',
  )
    ? null
    : {
        kind: 'LLPIN',
        prefix: prefix.join(''),
        sequence: sequence.join(''),
        listingStatus: 'NOT_APPLICABLE',
        stateName: null,
        incorporationYear: null,
        companyType: null,
      }
  return result(raw, 'LLPIN', details, issues)
}
