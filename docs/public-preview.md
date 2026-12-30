# Staff Profiler public-safe UI and wording preview

This is a separately built UI preview of the existing Staff Profiler workspace, designed in its established green/ivory visual language. It demonstrates plain-language navigation, company setup, team notes, check-ins, saved practice and a separately linked fictional personal reading layout. It is not a production employee system, a calculated personal report or the complete private catalogue.

## Public lane
- Home: **See how it works**, **Add my company**, **View my team**. Clear empty states and direct next steps.
- My company: choose a fixed fictional company. No actual company details, logins or free-text fields.
- My team: sample named teammates and shared work notes, plainly separated from personal readings. The only observations are explicitly invented, voluntary shared feedback. No ranking, compatibility scoring, predictions, inferred stress, job assignments or hiring recommendations.
- Check-ins: start with shared feedback, choose a useful question/action, save a practice plan using fixed role and time choices, revisit or clear only the plan.
- Fictional personal example: direct **View sample personal report**, **Read a year**, and **Read a month** routing. A fictional self-reflection example demonstrates all nine main report topics and each of the three yearly and monthly topics, with plain first-person labels and optional reflection prompts, not calculated interpretations. This is not linked from a real or sample staff row in manager mode.
- Saved state is only an allowlisted fictional company key, sample-team boolean and fixed sample plan, with dates. No personal data is collected or transmitted. Everything is local to the browser.

## Build boundary
`npm run build` generates `dist` with precisely `index.html`, `preview.css`, and `preview.js` from `public-preview/`. It never reads the historical roster installers, report-description libraries, private catalogue archive, actual reports, credentials, or chart engine for the public output. Vercel uses this default build and exact output directory. Network connections are disabled in the preview's CSP. The old private app is not reachable via public routes or a hidden UI switch; only the explicit private local build serves it on loopback.

The original source files and engine remain in the original repository history, and the verified private first-use files are retained in the local legacy workspace. This patch does not publish the new 1,762-entry private catalogue or any real staff-record changes. An explicit `npm run build:private` and `npm run preview:private` produce and serve the legacy application for approved private review. Its historical data/access model has NOT been made safe for a public deployment. Do not publish its output. Real self-only readings and authorized practitioner tools require enforceable server-side access controls, consent, retention and confidentiality before release. Private chart calculations, compatibility, exports, report generator, settings and administration are not shown in this preview; they remain preserved for private authorized work.

Before production, run real user usability checks and settle the actual role/data access model; the browser verification is a functional demonstration only. Do not use fictional observations as evidence about any real person.

