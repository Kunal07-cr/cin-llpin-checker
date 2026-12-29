import type { IdentifierType } from '../types/validation.js'

// ASCII only. Full Unicode uppercasing can turn ß into two valid-looking letters.
export function normalizeIdentifier(raw: string): string {
  return raw.trim().replace(/[a-z]/g, letter => letter.toUpperCase())
}

/** Routing hints only. A candidate is always checked by its strict validator. */
export function detectIdentifierType(raw: string): IdentifierType {
  const id = normalizeIdentifier(raw)
  if (id.length >= 15) {
    if (/^[LU]\d{3}/.test(id) || /^.\d{5}[A-Z]{2}/u.test(id)
      || /[A-Z]{2}\d{4}[A-Z]{3}\d{4}/.test(id)) return 'CIN'
  }
  if (id.length >= 4 && id.length <= 12 &&
    (/^[A-Z]{3}(?:\d|.\d)/u.test(id) || /^.{1,5}-\d/u.test(id)
      || /^[A-Z]{3}-/.test(id) || /^.{3}[-_ ]\d{4}$/u.test(id))) return 'LLPIN'
  return 'UNKNOWN'
}
