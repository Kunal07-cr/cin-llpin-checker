# QA record | 30 December 2026

Base commit 9176c730918de6f38c041ae389ceed9f8e43437d. Node 24.24.0. The original clean install, TypeScript and build succeeded. Vitest returned failure because six flattened test suites had broken relative paths. The canonical 109 tests passed. After confirming identical copies and keeping the structured files, the same 109 ran without suite errors.

## Corrected checkout

| Check | Observation |
|---|---|
| npm ci | Passed, 58 packages added. Lockfile unchanged |
| npm run typecheck | Passed under strict TypeScript |
| npm test | 190 passed, seven files, zero failed. Vitest 5.1.2 |
| npm run build | Passed. Vite 8.4.6, 2,258 modules. JS 254.22 kB (81.66 gzip), CSS 22.81 kB (6.95 gzip) in measured run |
| npm audit | Zero reported vulnerabilities in the locked tree |
| Browser | Chromium production preview passed at 1360, 768, 390 and 320 CSS px, 860 high. No unexpected requests, HTTP errors, console errors or page exceptions recorded |
| axe-core | No violations reported for example results at 1360 light, 390 dark and 320 light |
| Lighthouse 13.9.1 | Local mobile simulation, initial page. Performance 95, accessibility 100, best practices 100, SEO 100. LCP 0.8 s, TBT 250 ms, CLS 0.054 |

Initial Lighthouse was 97/100/100/92. Added robots.txt and reran. Variance in timing is expected. These are lab observations, not field performance or certification. The production-preview browser exercised empty submission, examples, keyboard activation, decoded PN, missing hyphen, copy and clipboard readback, CSV download, duplicate and review filters, next/previous, theme persistence, reset and a 257-character row. Screenshots were inspected at 320 and 1360. Automated checks include contrast of core text tokens and reduced-motion browser settings. Physical phones, assistive technologies and other browser engines were not independently tested.

## Batch timing

Playwright pasted repeated U85110PN1993PLC145950 lines with a final newline at 1360 px. Wall times in milliseconds use performance.now from form submission until the first result appears plus one animation frame. Each run asserted total row count and cleared the form. These measure duplicate-heavy batches including scheduling and first-page rendering. They exclude paste, CSV and later pages.

| Rows | Three runs (ms) | Median (ms) |
|---:|---|---:|
| 1 | 43 / 50 / 39 | 43 |
| 10 | 52 / 56 / 69 | 56 |
| 100 | 45 / 48 / 35 | 45 |
| 1,000 | 45 / 62 / 51 | 51 |
| 10,000 | 208 / 259 / 274 | 259 |

The initial synthetic fill exceeded six seconds at 10,000 rows. The revised path uses clipboard paste and one controlled update for large text. Paste and readback alone took 368 / 279 / 511 ms. Different input methods preclude a direct speedup claim.

## Reproduce

Run the README checks. In one terminal run `npm run preview -- --host 127.0.0.1 --port 4300 --strictPort`. In a second terminal install the optional test tools without changing the manifest, set CHROME_PATH to a local Chrome or Chromium executable and run the script. Example for Windows PowerShell

```powershell
npm install --no-save --package-lock=false playwright-core@1.66.1 axe-core@4.14.1
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node scripts/browser.cjs
npx --yes lighthouse@13.9.1 http://127.0.0.1:4300 --chrome-flags="--headless" --output=html --output-path=../checker-lighthouse.html
```

CHECKER_URL can point at the released origin without a trailing slash. Run in a test profile with clipboard permissions. These QA tools are separate from the production bundle.

## Coverage and security

- Independent fixtures exercise the 39 labels, 12 classes, unknown codes and real published samples. Malformed input, invisible characters, multiple failures, future dates, duplicate boundaries, foreign labels, placeholder warnings and forced modes have targeted assertions. An old assertion about a disabled panel was updated to require the new default. Verification failures remain tested using mocks.
- React renders input as text. Control characters are exposed visibly. CSV quotes embedded quotes and prefixes potential spreadsheet formulas, including full-width operators. Spreadsheet import behavior varies. Review exported data before redistribution. No identifiers are persisted by the format checker.
- The existing URL responded publicly with HTML, logo, JS, CSS and loaded fonts at HTTP 200. Chromium used the unmodified responses fetched via curl because the sandbox browser did not trust the proxy certificate. At 1360 and 390 px the old three-line test returned one valid, one review (PN missing) and one invalid. This is baseline evidence only. No authenticated push or new deployment. The MCA home page returned 403 from this environment. No restricted requests were retried with bypass techniques.
- Static preview does not run Vercel Functions. The optional source was not enabled. No production lookup, deployment logs, live provider quota or genuine verification success is asserted. Keep secrets server-side. Apply provider-specific rate limits before enabling the function.

## Verification sources and access

- [MCA website FAQ](https://mca.gov.in/content/mca/global/en/help-faq/faqs/mca-website/v3-website.html) documents View Company/LLP Master Data. Use the official portal manually. Complete any access prompts there. No session cookies, restricted endpoints, CAPTCHA automation or scraping are used.
- [India OGD company master data](https://www.data.gov.in/catalog/company-master-data) describes company identifiers, names, dates, status and addresses. A catalogue entry alone does not establish a working API, permission to republish a particular record or coverage of LLPs.
- [OGD help](https://www.data.gov.in/help) describes registration, key generation and API requests. [API Setu SOP](https://apisetu.gov.in/sop) describes subscription and approval. No authorized unified service or public numeric quota for both identifiers was confirmed. Check the specific provider agreement, data licence, attribution and rate limits before enabling. No official credentials or exports are bundled.

## Server settings and contract

The optional Vercel or Netlify function handles POST /api/verify. It accepts application/json containing only an id from the UI. It checks origin, request size and format. The client deduplicates concurrent requests and waits up to 8 seconds. The upstream timeout is 5.5 seconds. There are no automatic retries.

| Variable | Scope | Meaning |
|---|---|---|
| VITE_REGISTRY_ENABLED | Public build | Default false. Set true only with a same-origin function and a tested, authorized source |
| MCA_COMPANIES and MCA_LLPS | Function runtime only | Optional JSON arrays of small, reviewed official extracts for the respective type |
| OGD_RESOURCE_ID | Function runtime only | Approved company dataset resource UUID |
| OGD_API_KEY | Function secret only | Key authorized for the chosen company resource |
| OGD_AS_OF | Function runtime only | Actual publication or data date of that resource in YYYY-MM-DD |

Use .env.example for names only. Configure secrets in the host's function environment, never in a VITE variable, repository or browser. Redact outbound query strings in infrastructure logs because the OGD request uses an API key parameter. Only load data explicitly cleared for public disclosure. The snapshot mechanism suits small extracts within host environment limits. Do not upload a complete register. Keep evidence of provenance outside the app and remove stale extracts.

Records require an exact normalized id, nonempty name, source MCA or OGD and asOf date. OGD is company-only. Optional status, incorporated and office may be absent or null. Dates use YYYY-MM-DD. Nothing is inferred for missing fields. The operator must validate source and dates. A label is not independent authentication.

The optional company adapter expects the api.data.gov.in resource service with a cin filter and a records array containing cin, companyname and optional companystatus, dateofregistration and registered_office_address. This is a **mock-tested contract**, not a confirmed live schema. Verify the approved resource's filtering, pagination, date formats, freshness and fields before enabling. Update the isolated mapping and tests if the resource differs. LLP lookups require an authorized extract. An OGD key alone does not enable LLP verification.

An exact, uniquely matched record shows Verification successful with the dataset date and local lookup time in IST. That time records the check, not an MCA certification. A mismatch or malformed record shows Verification failed. Missing configuration, no match, timeout, network failure, rejected access and rate limits show Verification unavailable. No match does not establish non-registration.
