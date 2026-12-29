# Phase 3 · CIN and LLPIN format checks

Merge the included src folders into the existing React project. Keep all existing UI files.
With TypeScript and Vitest installed, run these commands in the project root.

```cmd
npx vitest run src/tests
npm run build
```

Import the public functions from src/services/validation.ts. No React, network or storage access is needed.

- normalizeIdentifier(raw) trims outer whitespace and uppercases ASCII letters only.
- detectIdentifierType(raw) routes likely malformed candidates as well as correct identifiers. It is a heuristic. Very short or ambiguous text can be UNKNOWN.
- validateCIN(raw, year?) and validateLLPIN(raw) check one known kind.
- validateIdentifier(raw, year?) detects the kind and checks one line.
- validateBatch(text, year?) returns BatchRow[] in source order, ignoring blank lines. The first matching normalized line is stored in duplicateOfLine. All subsequent occurrences remain visible.
- The optional year defaults to the current calendar year in India. Tests can supply a fixed year.

Read issues for stable error codes, messages, severity and one-based positions in normalized text.
VALID means the local checks passed. NEEDS_REVIEW means formatValid is true with warnings. INVALID means at least one error, including a future or zero year. A wrong-length CIN has no parsed details. Fixed-width CIN fields with errors return null where appropriate. Use details.kind before accessing kind-specific fields.

## Scope and sources

Only the identifier is inspected. No registration, active status, current ownership, industry activity or actual serial allocation is verified. The industry field is checked for five digits only. No LLP state or year can be inferred. Classification and ownership share a single code. Local tables may omit recent or historical codes. Unknown codes, pre-1800 years and listed/private combinations trigger review as product heuristics. The year 1800 is not a statutory cutoff.

- [Government ASI manual, section 3.3.3](https://delhiplanning.delhi.gov.in/sites/default/files/Planning/asi_instruction_manual_2015-16.pdf) documents the six CIN fields and historical classifications.
- [Historical state code annexure, secondary reproduction](https://groups.google.com/g/csmysore/c/IJXKiKugJII) provides historical context. The local table also includes TG for Telangana.
- [MCA LLP examples](https://www.mca.gov.in/Ministry/pdf/NoticeLLPDElhi_30052018.pdf) illustrate the domestic serial format.
- [MCA portal](https://www.mca.gov.in/) provides registry services for separate verification.

Test inputs include synthetic examples. A passing test makes no claim about issuance. The host application remains responsible for paste size limits and rendering text safely.
