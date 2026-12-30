# Release inventory | 30 December 2026

Changes relative to 9176c730918de6f38c041ae389ceed9f8e43437d. See [QA](QA.md) for the validation results.

## Removed from the root only

Each left-hand file was byte-identical to the right-hand file **before edits**. The canonical files remain. In particular src/types/validation.ts and src/services/validation.ts are distinct. Keep api/verify.ts, netlify/functions/verify.ts and server/verify.ts.

| Remove root copy | Keep canonical path |
|---|---|
| App.tsx | src/App.tsx |
| Checker.tsx | src/pages/Checker.tsx |
| Guide.tsx | src/components/Guide.tsx |
| Results.tsx | src/components/Results.tsx |
| Skyline.tsx | src/components/Skyline.tsx |
| Verification.tsx | src/components/Verification.tsx |
| batch.test.ts | src/tests/batch.test.ts |
| cin.test.ts | src/tests/cin.test.ts |
| cin.ts | src/constants/cin.ts |
| identifier.ts | src/utils/identifier.ts |
| index.css | src/styles/index.css |
| llpin.test.ts | src/tests/llpin.test.ts |
| logo.svg | public/logo.svg |
| main.tsx | src/main.tsx |
| quality.test.mjs | src/tests/quality.test.mjs |
| registry.test.tsx | src/tests/registry.test.tsx |
| registry.ts | src/services/registry.ts |
| result.ts | src/utils/result.ts |
| useValidation.ts | src/hooks/useValidation.ts |
| validateCIN.ts | src/services/validateCIN.ts |
| validateLLPIN.ts | src/services/validateLLPIN.ts |
| validation.ts | src/types/validation.ts |
| vercel.test.ts | src/tests/vercel.test.ts |
| verify.ts | server/verify.ts |

## Added

- RESEARCH.md
- public/robots.txt
- scripts/browser.cjs
- src/components/Breakdown.tsx
- src/tests/audit.test.ts
- src/utils/export.ts


## Modified

- AI_USAGE.md
- CHANGES.md
- DEMO.md
- PHASE3.md
- QA.md
- README.md
- src/components/Results.tsx
- src/constants/cin.ts
- src/hooks/useValidation.ts
- src/pages/Checker.tsx
- src/services/validateCIN.ts
- src/services/validateLLPIN.ts
- src/services/validation.ts
- src/styles/index.css
- src/tests/registry.test.tsx
- src/types/validation.ts
- src/utils/identifier.ts
