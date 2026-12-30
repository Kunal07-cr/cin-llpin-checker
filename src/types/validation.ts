export type IdentifierType = 'CIN' | 'LLPIN' | 'UNKNOWN'
export type ValidationStatus = 'VALID' | 'INVALID' | 'NEEDS_REVIEW'
export type ErrorCode =
  | 'MULTIPLE_IDENTIFIERS'
  | 'PLACEHOLDER'
  | 'UNSUPPORTED_FOREIGN'
  | 'EMPTY_INPUT'
  | 'UNKNOWN_IDENTIFIER'
  | 'INVALID_LENGTH'
  | 'INVALID_LISTING_STATUS'
  | 'INVALID_INDUSTRY_CODE'
  | 'INVALID_STATE_FORMAT'
  | 'UNKNOWN_STATE_CODE'
  | 'INVALID_YEAR_FORMAT'
  | 'INVALID_YEAR'
  | 'FUTURE_YEAR'
  | 'HISTORICAL_YEAR_REVIEW'
  | 'INVALID_COMPANY_TYPE_FORMAT'
  | 'UNKNOWN_COMPANY_TYPE'
  | 'INVALID_REGISTRATION_NUMBER'
  | 'INVALID_LLP_PREFIX'
  | 'MISSING_HYPHEN'
  | 'INVALID_SEPARATOR'
  | 'INVALID_LLP_SEQUENCE'
  | 'SUSPICIOUS_COMBINATION'

export interface ValidationError {
  code: ErrorCode
  severity: 'ERROR' | 'WARNING'
  message: string
  /** One-based position in the trimmed identifier, when applicable. */
  position?: number
  endPosition?: number
}

export interface CINDetails {
  kind: 'CIN'
  listingStatus: 'LISTED' | 'UNLISTED' | null
  industryCode: string | null
  stateCode: string | null
  stateName: string | null
  incorporationYear: number | null
  companyTypeCode: string | null
  companyType: string | null
  ownership: string | null
  registrationNumber: string | null
}

export interface LLPINDetails {
  kind: 'LLPIN'
  prefix: string | null
  sequence: string | null
  listingStatus: 'NOT_APPLICABLE'
  stateName: null
  incorporationYear: null
  companyType: null
}

export interface ValidationResult<
  T extends CINDetails | LLPINDetails = CINDetails | LLPINDetails,
> {
  identifierType: T['kind'] | 'UNKNOWN'
  originalInput: string
  normalizedInput: string
  status: ValidationStatus
  formatValid: boolean
  details: T | null
  issues: ValidationError[]
  registryVerification: 'NOT_PERFORMED'
}

export interface BatchRow extends ValidationResult {
  lineNumber: number
  isDuplicate: boolean
  duplicateOfLine: number | null
}
