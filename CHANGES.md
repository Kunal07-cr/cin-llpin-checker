# Changes from the final checker archive

New files

- api/verify.ts, server/verify.ts, vercel.json and .vercelignore
- src/tests/vercel.test.ts and CHANGES.md

Modified files

- netlify/functions/verify.ts now exports the shared handler while retaining Netlify configuration.
- src/services/registry.ts, src/services/validation.ts, src/services/validateCIN.ts, src/services/validateLLPIN.ts  src/utils/identifier.ts and src/utils/result.ts use explicit ESM import extensions. The validation rules and /api/verify endpoint are unchanged.
- tsconfig.json includes both hosting entry points and the shared service.
- .env.example and .gitignore describe deployment variables and exclude local Vercel state.
- README.md and QA.md cover deployment and the checks performed.

No UI component, animation, stylesheet, dependency or lockfile changes.
