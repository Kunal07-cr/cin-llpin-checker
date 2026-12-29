import { companyTypes, states } from '../constants/cin.js'
import type { CINDetails, ErrorCode, ValidationError, ValidationResult } from '../types/validation.js'
import { normalizeIdentifier } from '../utils/identifier.js'
import { result } from '../utils/result.js'

export function indiaYear(): number {
  return Number(new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata', year: 'numeric',
  }).format(new Date()))
}

export function validateCIN(raw: string, currentYear = indiaYear()): ValidationResult<CINDetails> {
  const chars = Array.from(normalizeIdentifier(raw))
  const issues: ValidationError[] = []
  if (chars.length !== 21) {
    // A missing character shifts later fields. Do not decode them as if aligned.
    return result<CINDetails>(raw, 'CIN', null, [{
      code: 'INVALID_LENGTH', severity: 'ERROR',
      message: `CIN requires 21 characters. Received ${chars.length}.`,
    }])
  }

  function field(start: number, end: number, allowed: RegExp, code: ErrorCode, expected: string) {
    const value = chars.slice(start - 1, end)
    const offset = value.findIndex(char => !allowed.test(char))
    if (offset === -1) return value.join('')
    const position = start + offset
    issues.push({ code, severity: 'ERROR', position,
      message: `${expected}. Found ${JSON.stringify(value[offset])} at position ${position}.` })
    return null
  }

  function warn(code: ErrorCode, position: number, message: string) {
    issues.push({ code, position, message, severity: 'WARNING' })
  }

  const listing = field(1, 1, /[LU]/, 'INVALID_LISTING_STATUS', 'Listing status must be L or U')
  const industryCode = field(2, 6, /[0-9]/, 'INVALID_INDUSTRY_CODE', 'Industry code requires five digits')
  const stateCode = field(7, 8, /[A-Z]/, 'INVALID_STATE_FORMAT', 'State code requires two letters')
  const stateName = states.get(stateCode ?? '') ?? null
  if (stateCode && !stateName) {
    warn('UNKNOWN_STATE_CODE', 7, `State code ${stateCode} is not in the local table. Check MCA records.`)
  }

  const yearText = field(9, 12, /[0-9]/, 'INVALID_YEAR_FORMAT', 'Incorporation year requires four digits')
  let year = yearText ? Number(yearText) : null
  if (year !== null && (year === 0 || year > currentYear)) {
    issues.push({ code: year === 0 ? 'INVALID_YEAR' : 'FUTURE_YEAR', position: 9, severity: 'ERROR',
      message: year === 0 ? 'Incorporation year cannot be 0000.'
        : `Incorporation year ${year} cannot be later than ${currentYear}.` })
    year = null
  } else if (year !== null && year < 1800) {
    warn('HISTORICAL_YEAR_REVIEW', 9, `Unusually early year ${yearText}. Confirm against MCA records.`)
  }

  const companyTypeCode = field(13, 15, /[A-Z]/, 'INVALID_COMPANY_TYPE_FORMAT',
    'Company classification requires three letters')
  const classification = companyTypes.get(companyTypeCode ?? '')
  if (companyTypeCode && !classification) {
    warn('UNKNOWN_COMPANY_TYPE', 13, `Unknown company classification ${companyTypeCode}. Check MCA records.`)
  }
  if (listing === 'L' && ['PTC', 'OPC', 'FTC', 'ULT', 'GAT'].includes(companyTypeCode ?? '')) {
    warn('SUSPICIOUS_COMBINATION', 13, `Listed status with ${companyTypeCode} is unusual. Check MCA records.`)
  }
  const registrationNumber = field(16, 21, /[0-9]/, 'INVALID_REGISTRATION_NUMBER',
    'Registration number requires six digits')

  return result<CINDetails>(raw, 'CIN', {
    kind: 'CIN', listingStatus: listing === 'L' ? 'LISTED' : listing === 'U' ? 'UNLISTED' : null,
    industryCode, stateCode, stateName, incorporationYear: year, companyTypeCode,
    companyType: classification?.[0] ?? null, ownership: classification?.[1] ?? null,
    registrationNumber,
  }, issues)
}
