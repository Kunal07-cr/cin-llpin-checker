import type { CINDetails, LLPINDetails, ValidationError, ValidationResult } from '../types/validation.js'
import { normalizeIdentifier } from './identifier.js'

export function result<T extends CINDetails | LLPINDetails>(
  originalInput: string, identifierType: ValidationResult<T>['identifierType'],
  details: T | null, issues: ValidationError[],
): ValidationResult<T> {
  const normalizedInput = normalizeIdentifier(originalInput)
  if (!normalizedInput) {
    issues = [{ code: 'EMPTY_INPUT', severity: 'ERROR', message: 'Enter a CIN or LLPIN.' }]
  }
  const formatValid = !issues.some(issue => issue.severity === 'ERROR')
  return {
    originalInput, normalizedInput, identifierType, details, issues, formatValid,
    status: !formatValid ? 'INVALID' : issues.length ? 'NEEDS_REVIEW' : 'VALID',
    registryVerification: 'NOT_PERFORMED',
  }
}
