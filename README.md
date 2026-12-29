# CIN & LLPIN Checker

[Earlier public deployment](https://cin-llpin-checker.devotedgown512.chatgpt.site/) · [Demo](DEMO.md) · [QA report](QA.md) · [AI usage](AI_USAGE.md)

Indian business identifiers arrive in spreadsheets and documents with missing characters, extra spaces and repeated rows. The checker helps accountants, lawyers and owners locate errors by line and read the information actually present in the identifier.

**The public build checks formats locally. Automated registry access is unavailable.** A format result never confirms incorporation, current standing or ownership. Follow the MCA link to check the official master record.

## Features and usage

Paste one identifier per line. Auto-detect handles mixed batches. CIN or LLPIN mode forces the corresponding validator. Enter submits, Shift+Enter starts a new line. Use the example, copy a normalized identifier, filter results or clear the form. Theme is the only preference saved. Batch limits are 10,000 lines, 1,000,000 UTF-16 code units and 256 per line. Blank lines are skipped, source line numbers retained and duplicates linked to the first occurrence. Pagination shows ten rows at a time.

## Architecture and folders

The React application uses strict TypeScript, Vite, Tailwind CSS, Lucide, locally served Inter and Vitest. No database or external font service is required.

| Path | Purpose |
|---|---|
| src/main.tsx and src/App.tsx | Entry, theme and navigation |
| src/pages and src/components | Checker, results, verification panel, skyline and guide |
| src/hooks/useValidation.ts | Submission, limits, focus and format selection |
| src/services | Independent validators, batch handling and registry client |
| src/constants, src/utils and src/types | Dictionaries, normalization, issues and result contracts |
| src/styles and public | Theme, responsive styling and logo |
| src/tests | Unit, rendering, service integration and quality tests |
| api/verify.ts and netlify/functions/verify.ts | Vercel and Netlify entry points |
| server/verify.ts | Shared server-only handler for both hosts |
| vercel.json | Vite build, SPA fallback and response headers |
| netlify.toml, .env.example and vite.config.ts | Build, hosting policy and configuration |

The form delegates to validateBatch. Each line is trimmed and ASCII letters uppercased. The detector routes plausible malformed inputs to a strict validator. React consumes structured results. Registry evidence has a separate state. Only an explicit lookup in an enabled deployment sends a normalized ID to the same-origin function.

## Rules

CIN has 21 characters. Positions 1, 2–6, 7–8, 9–12, 13–15 and 16–21 encode L/U listing, five industry digits, two state letters, incorporation year, three ownership/class letters and six registration digits. Year zero and future years fail. The current year uses India time. Unknown codes, dates before 1800 and some unusual listed/private combinations trigger review. These warnings are local heuristics. A definitive error wins over a warning.

A domestic LLPIN contains three letters, an ASCII hyphen and four digits. Leading zeros stay intact. State and year are not encoded. Foreign registration numbers are outside scope. See [format evidence](PHASE3.md) for historical references. The dictionaries are not exhaustive. Industrial activity, actual serial allocation and current legal status require external evidence.

## Local setup, development and testing

Use Node.js 24 LTS with npm in the extracted project directory. No environment file is needed for the public configuration.

~~~sh
npm ci
npm run dev
~~~

Open the URL printed by Vite. In a second terminal run the following.

~~~sh
npm test
npm run typecheck
npm audit
npm run build
npm run preview
~~~

Use npm run test:watch for interactive tests. The build runs strict checking before bundling into dist. Both Vite commands serve the frontend only. See QA.md for executed checks and DEMO.md for the smoke test.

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

## Vercel deployment

Use Node 24 and run these commands in the directory containing package.json. The Vercel CLI is a deployment tool and is not required at runtime.

~~~sh
npm ci
npm run typecheck
npm test
npm run build
npx vercel@latest login
npx vercel@latest link --project cin-llpin-checker
npx vercel@latest deploy --prod --verify
~~~

For an initial deployment to a new project, replace the last two commands with the following after checking that the account and team are correct.

~~~sh
npx vercel@latest deploy --prod --project cin-llpin-checker --create-if-missing --yes --verify
~~~

For repeat releases in a linked checkout, run the local checks and the final deploy command. The Vite preset runs npm ci and npm run build, then serves dist. Extensionless browser paths fall back to index.html. API paths and assets are excluded. Check the production URL in a signed-out window, refresh /guide and try the demo. A direct GET to /api/verify should return 405. Valid same-origin POST requests without a configured source return 503. Production environment changes require a redeploy.

Keep the public flag unset or false for format checks. No keys are required. If adding an approved dataset, set secrets only in Vercel project environment settings for the intended runtime. Netlify's rate limit configuration does not carry over. Configure equivalent Vercel Firewall limits on /api/verify before enabling any upstream quota. Check origin, public access, logs and resource permission before enabling the flag. No live registry access is included.

## Other hosts

For static hosting use npm ci followed by npm run build and publish only dist. Keep the registry flag false. On Render choose Static Site, use npm ci && npm run build and set publish directory to dist. The app has one HTML entry point and fragment navigation, so no SPA rewrite is needed. Hosting the frontend alone cannot run a function.

For an authorized lookup deployment, import the source into Netlify with netlify.toml. Use the function runtime settings above, check the host applies the rate-limit rule, verify the exact provider contract with an approved test record and confirm logs exclude secrets. Then enable the public flag and rebuild. Test authentication failures, quota and unavailable states before release. The handler declares a local cap of 10 requests per IP/domain per minute. Reduce it or apply tighter upstream limits where required. Keep the integration off if approval, service coverage or provenance is uncertain.
