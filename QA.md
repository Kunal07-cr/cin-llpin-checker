# Phase 6 QA report

## Scope and results

The final automated suite ran with Vitest on Node 24. All **104 tests across five files passed**. The suite comprises 63 original engine tests, 37 verification and integration checks and four quality checks. No test calls a live registry.

| Area | Evidence |
|---|---|
| Parsing | Both formats, case, whitespace, malformed characters, years, lengths, errors, unknown codes, leading zeros, original lines and duplicates |
| Boundaries | 10,000 rows, oversized single input, repeated submissions, hidden characters and formula-like text |
| Registry | CIN and LLP fixtures, exact match, missing settings, missing and malformed records, private fields, duplicates, abort, network exception, HTTP errors including authentication and rate limits |
| Presentation | React server rendering with parser output, escaped markup, separate failed, unavailable and successful states |
| Accessibility | Keyboard Enter, empty-input focus, descriptive labels, results filter state and announcements reviewed. Core foreground/background tokens in both themes meet 4.5 to 1 in automated checks |
| Toolchain | npm run typecheck and production build passed. npm audit reported zero known vulnerabilities at review time. No lint script is configured |

The browser preview accepted the six lines in DEMO.md. Results showed 3 valid formats, 2 invalid entries and 1 review. The duplicate pointed to line 2. The invalid filter displayed both the hyphen and listing corrections. The public configuration showed verification unavailable. Earlier Phase 4 browser checks covered 320, 390, 768 and 1360 pixels. These viewport runs preceded the registry panel. No claim of formal accessibility certification or a full screen-reader and cross-browser matrix.

## Security and reliability changes

- Kept identifier parsing local and registry requests opt-in. Escaped text rendering, visible control-character markers, bounded input, no HTML injection sink, same-origin POST, strict body and response limits and an outbound host fixed in code.
- Limited fields and dates, refused duplicate matches, invalid JSON and redirects. Returned generic messages instead of raw exceptions. API key and server configuration stay outside the browser bundle. A build with a test sentinel excluded the sentinel, test secret, server key name and upstream host from dist.
- Added no-referrer and a production content policy. The optional Netlify configuration includes anti-framing and nosniff headers. The optional server function declares 10 requests per IP and domain per minute. This is an application policy, not an MCA quota.
- Shared concurrent lookups for the same normalized ID, set deadlines, bounded line counting and memoized filters and numbering. Pagination renders at most ten cards.
- An early contrast test read CSS through a stubbed import. It now reads the actual stylesheet. Core token coverage does not measure every translucent or hover state.

## Remaining risks

No authenticated provider exchange, live dataset freshness check or Netlify infrastructure test was possible. Success cases used mocks. The source label and date of an imported record require operator provenance review. Public lookup permission, quotas, host logs and resource-specific field names must be checked before enabling any service. An Origin check is not authentication. Add caller authentication before using non-public data. Browser clipboard permission and local preference storage are optional. Audit results are point-in-time and do not establish absence of defects.

## Vercel migration checks

The 104 tests above were retained. Five additional tests cover the Vercel entry point, missing settings for CIN and LLPIN, route exclusions, method/origin restrictions and the client contract. The combined run passed 109 tests in six files. Strict TypeScript and the Vite production build passed. The browser checks on the local production preview covered 320, 390, 768 and 1360 pixel widths, a refreshed /guide, local fonts and logo, both themes, error filtering, duplicates, clipboard, mixed input, pagination and long input. No page or console errors were recorded in those runs. Local Vite preview does not emulate Vercel serverless execution. The Vercel function tests use web Request objects and synthetic fixtures, never the live registry.
