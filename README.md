# CIN & LLPIN Checker

[Public site](https://cin-llpin-checker-ten.vercel.app/) · [Repository](https://github.com/Kunal07-cr/cin-llpin-checker) · [Research](RESEARCH.md) · [Tests](QA.md) · [AI usage](AI_USAGE.md)

## The problem

A CA, lawyer or business owner receives a column of Indian company and LLP identifiers. They need to spot transcription errors, decode the available fields and find the original lines to correct. The app checks formats locally. A passing result cannot establish registration, current status or ownership.

## Try it in 30 seconds

Choose **Try 6 examples** and press **Enter**. Four rows pass, two fail and the sixth repeats line three. Select any segment to see what it means. Use Shift + Enter for a new line. Auto-detect accepts mixed lists. CIN and LLPIN modes force a specific check.

| Input | Expected result |
|---|---|
| L17110MH1973PLC019786 | Listed public company, Maharashtra, 1973. Registration 019786 |
| U85110PN1993PLC145950 | Unlisted public company, Maharashtra (Pune), 1993 |
| AAA-1234 | Domestic LLP format. Listing and company class do not apply. State and year are absent |
| X17110MH1973PLC019786 | Position 1 needs L or U |
| AAA1234 | Insert a standard hyphen at position 4 |
| aaa-1234 | Normalizes to AAA-1234. Duplicate of line 3 |

Examples include synthetic data. Try `U12345ZZ2020PTC012345` to see **Valid format · Needs review**. Review is a subset of valid formats. Duplicates can occur in any category. The first matching line stays visible. Blank lines preserve source numbering. Pages show ten results. Bulk copy includes all passing occurrences, including warnings. CSV exports all rows, even when filtered. It quotes cells, escapes controls and guards formulas and zero-padded numbers with an apostrophe. Import as text for precise spreadsheet handling.

## Run locally

Install Node.js 24 and npm. From the folder containing package.json run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No API key or environment file is required. Use `npm run test:watch` while editing. For a release check run

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

## Architecture

React, strict TypeScript, Vite, Tailwind CSS, Lucide, locally hosted Inter and Vitest. The textarea supplies source lines to the validation hook. A batch parser selects the validator, records first occurrences and yields every 500 lines. Typed rows feed the result cards, filters, clipboard and CSV. No database or remote calls are required. The theme preference is stored locally.

| Path | Responsibility |
|---|---|
| src/pages, src/components, src/styles | Checker, results, accessible segments, guide and themes |
| src/hooks | Editor limits, scheduling and focus |
| src/services, src/utils | Routing, pure checks, optional client, normalization, results and CSV |
| src/constants, src/types | Jurisdictions, classifications and result contracts |
| src/tests, scripts | Vitest and optional Chromium checks |
| public | Logo and crawler policy |
| server, api, netlify/functions | Shared optional verifier and separate host adapters |

## What gets checked

CIN is 21 characters. The example splits into `L | 17110 | MH | 1973 | PLC | 019786`.

| Positions | Meaning and rules |
|---|---|
| 1 | L listed or U unlisted |
| 2–6 | Five industry digits, no assumed business description |
| 7–8 | Two jurisdiction letters. Preserve regional and historical codes |
| 9–12 | Four year digits. Reject 0000 and future years using India time |
| 13–15 | Three classification letters |
| 16–21 | Six registration digits, retained as text |

PLC/PTC mean public/private limited, OPC one-person, GOI/SGC central/state government, NPL non-profit, FLC/FTC public/private foreign companies incorporated in India, ULL/ULT public/private unlimited and GAP/GAT public/private guarantee and association. [Research and source links](RESEARCH.md) include the ASI manual, MCA examples and issuer disclosures.

Domestic LLPIN uses three ASCII letters, a standard hyphen and four digits. The checker trims outer whitespace and uppercases ASCII letters only. It preserves originals, flags internal spaces and Unicode lookalikes, highlights aligned errors and avoids decoding shifted CIN fields. Unknown letter codes, unusual combinations, pre-1800 years and all-zero serial or industry fields warrant review. No automatic correction or foreign registration validation. Very ambiguous lines may require forced mode. Limits are 10,000 lines, 256 characters per line and one million characters per batch.

## Evidence and release

On the local production preview, 190 tests passed in seven files. Three 10,000-row runs had a median of 259 ms from submission to the first results page, excluding paste. Lighthouse scored 95 performance and 100 each for accessibility, best practices and SEO. See [QA](QA.md) for methodology and limitations. ChatGPT and Codex assisted with implementation and testing. [AI_USAGE.md](AI_USAGE.md) describes the prompt sequence, source checks and corrections.

Use the existing Vercel project connected to main. Root is the repository root, preset Vite, install `npm ci`, build `npm run build`, output `dist`. Keep `VITE_REGISTRY_ENABLED` unset or false. The SPA fallback excludes API paths and assets. After pushing, verify the production commit, open the URL signed out, reload and repeat the six-row check. The optional server contract and permissions are in [QA](QA.md#verification-sources-and-access). No paid service is needed.
