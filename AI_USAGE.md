# How AI was used

ChatGPT and Codex assisted with research, design, implementation, debugging, testing and this documentation. The work was iterative. The final audit used the existing GitHub checkout and public deployment. It would be inaccurate to describe the whole project as unaided coding or to claim a measured three-hour build.

## Recorded instructions

These short quotes come from the supplied conversation and assignment brief. The discussion below summarizes the work. It is not a reconstructed chat transcript.

| Stage | Prompt excerpt | Decision and check |
|---|---|---|
| Research | “Do not write code yet.” | Separate what can be decoded from what requires a registry. Check the ASI format and actual disclosures. |
| Architecture | “Separate the validation engine from the UI.” | Plain TypeScript returns typed findings. Tests call it without React or a network. |
| Form and results | “Do not duplicate validation logic.” | Auto and forced modes share the same validators. Test the mixed input through the real UI. |
| Verification | “Never fabricate company information.” | Do not look up names from fixtures. Optional requests are explicit and mocked in tests. |
| Release | “Do not recreate the project from scratch.” | Compare root copies with canonical files and preserve distinct function entry points. |
| Audit | “Do not blindly trust AI-generated mappings.” | Reproduce PN, check the issuer, then test other codes separately. |

## Where evidence changed the result

1. **A known company triggered review.** The supplied Capgemini CIN reproduced the warning on the live site. The company's disclosure tied PN to Pune, Maharashtra. The fix is a jurisdiction entry shared by all CINs. ELGi and Ladakh SIDCO were separate evidence for TZ and LH. No city was inferred from an office name alone. See [research notes](RESEARCH.md).
2. **Public and listed answer different questions.** U and PLC can coexist. A supposedly helpful rule rejecting that pairing would reject the actual Capgemini example. Unusual private/listed combinations get a warning. An old 1881 record also rules out a 1900 minimum.
3. **A complete-looking table can be misleading.** An LLP serial cannot supply a state or year. Those fields explain the absence. Optional registry access stays separate. The original disabled panel suggested a failed service on every valid row, so the default now explains what was checked and links to MCA.
4. **Green assertions hid a broken checkout.** The prior screenshots showed two missing paths, api/verify.ts and src/main.tsx. The audited checkout had both, plus root copies. Six copied suites failed to resolve imports while the canonical assertions passed. Comparing paths and file bytes before deletion preserved server logic, types and tests with similar names.
5. **Tests had to challenge the UI.** The first 10,000-line browser fill timed out. A large-paste handler inserts the clipboard text in one update and preserves selection boundaries. The new test uses a real browser clipboard, checks the pasted length, asserts the result count and times submission separately. An earlier Lighthouse run identified a missing robots file. Both checks were repeated after changes.

## Review boundaries

The user supplied the brief, deployment evidence, actual counterexample and constraints. AI generated implementation changes and tests, compared source outputs and ran the tools. Expected labels and published examples are explicit fixtures, separate from the maps under test. Changing the old disabled-panel assertion followed a changed requirement. The registry failure tests remain.

Human review still matters for judging sources, acceptable warning thresholds, privacy and the public submission. No firsthand user testing, official registry authentication or personal authorship of individual changes is claimed. Automated accessibility checks cannot establish how every screen reader behaves. Before presenting, rerun the examples and be prepared to explain the review policy, the duplicate map and the deployment diff.
