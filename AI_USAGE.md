# AI-assisted development record

The project used ChatGPT and Codex for research, architecture, implementation and testing. The notes below summarize the actual development conversation. They are not a verbatim transcript.

## How the work was directed

1. Research first. The initial request asked for government references, edge cases and limits before code. This uncovered the difference between a structured CIN and an LLP serial. The UI leaves LLP state and year unavailable.
2. Scope the implementation. The brief specified React, TypeScript, Vite and Tailwind within a three-hour assessment. Keeping parsing in browser-only TypeScript avoids a server, credentials and third-party identifier lookups.
3. Test the engine before building the interface. The request specified four reusable functions, structured errors, normalization and Vitest tests. Candidate detection is separate from strict validation, so AAA1234 can receive a missing-hyphen message.
4. Integrate without rewriting the engine. The frontend brief required reuse of Phase 3 and no fabricated registration data. The original engine and test files were compared byte for byte against the Phase 3 archive.

## Where checking changed the implementation

- A 1900 cutoff would reject historical records. The tests include U99999RJ1881PTC001084. The pre-1800 warning remains a heuristic.
- A hyphen within a malformed prefix could mislead a parser that always takes the first separator. A-A-1234 now reports a prefix error at position 2.
- The first frontend build rejected a font package subpath. Switching to its supported default import fixed the build and kept font delivery local.
- The desktop screenshot showed the decorative skyline extending into navigation. The illustration height was constrained and pointer events disabled.

## Evidence and limits

Run npm test for the 63 engine tests and npm run build for strict type checking and production compilation. Browser checks during development covered Chromium at 320, 390, 768 and 1360 pixels, including filters, duplicates, copying, switching themes, pagination and keyboard input. Other browser engines were not checked. The reference tables are not exhaustive. See PHASE3.md for the underlying sources.

## Final verification and QA work

The final request required an authorized source and separate registry states. Research found an official manual route and a company catalogue but no confirmed unified live API. The implementation therefore keeps the public lookup disabled. Server adapters and the UI are tested against controlled fixtures. The suite expanded from 63 to 104 tests. See QA.md for checks, fixes and limitations.
