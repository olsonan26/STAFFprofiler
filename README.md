# Actual Staff Profiler — private owner review

This branch retains the original workspace, forms, company/team routes, report renderer, date-based readings and design. The updated review is owner-only and fictional-only. See [scope and build gates](docs/owner-review.md). The default public build deliberately serves only a closed review notice. The actual version is available locally with `npm run preview:owner-review`. Never deploy `dist-owner-review` to a public web host.

# Staff Profiler

A redesigned client and people workspace with preserved Staff Profiler workflows, a ten-step interactive tutorial, and personal chart calculations from the user's LFS-SOFTWARE repository.

[Open the live app](https://staffprofiler.vercel.app/) · Demo access: **demo / demo**

## Run locally

Use Node.js 24. Run `npm ci`, then `npm start`. Open http://127.0.0.1:4186/.

Records stay in this browser's local storage. This is a local demo login, without shared accounts or cloud persistence. Original login credentials and private source-site captures are not published.

Timeline calculation popups and month-click details are off by default. The demo administrator can check **Show calculation details** on job results to verify PYE, PY and monthly values, and uncheck it to hide them again. The preference stays in this browser. Chart workspaces without the administrator capability cannot enable these details, even with a saved preference. The current demo login represents the administrator; real client account authentication and server-enforced roles are not implemented.

## Deploy on Vercel

Import **olsonan26/STAFFprofiler**, branch **main**, root directory **.**, framework **Other**. The included configuration runs `npm ci`, `npm run build`, and publishes `dist`. No environment variables are required. The build compiles the preserved TypeScript chart arithmetic into a local browser module; routes such as `/clients` support refreshes.

Check locally with `npm run check`, `npm test`, `npm run build`, then `npm run preview`.

## Explore the workspace

1. Choose **The Blennerhassett** in the permanent client selector to explore the supplied staff roster.
2. Open **Clients** and select **Active jobs**, or use **Jobs** in the sidebar.
3. Open a placement or shuffle job. Use Monthly / Daily to switch the timeline, and search to find a person.
4. Hover or focus a month for PYE / PY and monthly values. Click it for chart values.
5. Select a person's name, then **View their chart**. Explore annual and monthly values using the year controls or age slider.
6. Start the guided walkthrough from **Take a tour**, the sidebar tutorial card, or **Help**.

The Blennerhassett staff roster contains 76 unique entries transcribed from the user's screenshots, including the follow-up corrections **Audrey Moodie** and **Richard Kyle Kessell**. Middle initials are omitted; written-out middle names are retained. Both Full Name and Called Name use the listed name. Nicknames, including Kyle, are reference notes and do not affect calculations. Any record flagged **Needs review** has unavailable scores until its name and date are verified in staff details.

The previous 85 fictional staff records are replaced only when untouched; edited and user-created records are preserved. Removed samples have a reversible archive in the local workspace data. The main staff compatibility job selects all 76 roster entries; select a real reference person using **Shuffle to this person**. Applicants and other example jobs remain marked as samples. Roster installation runs once and does not re-create deleted staff records.

## What works

- A consistent forest and ivory design, responsive sidebar, client selector, record search, accessible menus, and restrained motion with reduced-motion support.
- Client creation, editing, nested clients, selection, and return to the primary organisation.
- Staff and applicant details, company labels, required fields, date validation, person menus, and personal charts.
- Regular and shuffle job details, supervisor selection, person selection, copying, and open-job results.
- User details, report types, datafiles, permission settings, original presets, fees, and account details.
- Local saves, client-scoped records, deletion with confirmation and Undo, and sign-out.
- Replayable tutorial with Next, Back, Exit, and restoration of the starting client and page.
- Calculated full-name, heart's desire, birthforce, ultimate goal, P/M/E/I letter proportions, annual ESS (labelled PYE), PY, COM, CY, active letters, PM, PME, MCOM, seasons, pinnacles, and challenges.

## Calculation provenance and limits

Eight arithmetic source files are preserved from [LFS-SOFTWARE](https://github.com/olsonan26/LFS-SOFTWARE/tree/463d8919faae0210a47eb16395285652c247b993), with original paths and SHA-256 hashes in `vendor/lfs/source-manifest.json`. The adapter validates identity inputs and sends an unambiguous ISO date to the annual engine while retaining the report's DD/MM/YYYY convention. No criminology interface, datasets, narratives, or person dossiers are imported.

The LFS chart engine establishes **personal chart values**. Job timeline colours and birthday leaves now follow the user's chart indicator rules, documented in `chart-calculation-contract.md`. Compatibility now follows the user-approved directional model supplied on 2026-10-08: independent weighted Called/Whole Name bars, seven direct layers, weighted cross-layer matching, and persistent reference shuffling. These are model scores, not verified SP6 scoring. The summary graph displays each compared person’s overall weighted score against the current reference. Compatibility views display numerical results only.

Person reports now include the saved narrative interpretations and a branded browser print / Save as PDF view. Save & Run, production authentication, account password changes, email delivery, live permission enforcement, and shared cloud data require separate services. Saved permissions and fees are demo settings; they neither grant real access nor bill anyone.

## Source organisation

- `app.js`: routing, forms, local persistence, and existing business interactions.
- `workspace.js`, `design.css`, `icons.js`: navigation, redesigned views, forms, and design system.
- `tutorial.js`: guided click-through.
- `charts.js`, `personal-chart.js`: results, tooltips, person actions, and personal chart views.
- `pattern-indicators.js`: chart-derived red/yellow/green cells, birthday leaves, and orange PY bars; independent of matching scores.
- `timeline-sheet.js`, `timeline-sheet.css`: the LFS continuous chart sheet, original chart text colours, and branded controls.
- `engine-adapter.ts`, `compile-engine.mjs`, `vendor/lfs/`: source-preserving calculation integration.
- `pmei.js`: full birth name letter counts and exact PMEI composition percentages, independent of birthdates and matching results.
- `compatibility.js`, `compatibility-view.js`: versioned directional matrix, weights, comparison/ranking engine, two green bars and expandable details.
- `chart-data.js`: fictional sample records and the legacy supplied-result contract.
- `templates.json`, `presets.json`, `assets/source.css`: captured form structure and original selections retained for workflow fidelity.
- `build.mjs`, `server.mjs`, `vercel.json`: static deployment and loopback preview.

Original inspection evidence is described in `recreation-report.md`; newer verification is recorded in `design-qa.md`.

PMEI pills use unrounded name composition percentages in Physical → Mental → Emotional → Intuitive order. Hover for letter counts and displayed percentages; zero counts have zero width. Missing birth names leave the pill empty. Cross-matching and Genius Factor do not affect composition. After `npm start`, the development-only verification page at http://127.0.0.1:4186/tests/fixtures/pmei.html exercises both percentage examples and the actual job-results component without saving records. It is excluded from the deployment build.

Personal charts follow LFS's continuous report layout: identity calculations, 30 yearly columns, a three-year / 36-month summary, and 80 extended yearly columns. Chart letters and digits retain the exact LFS screen colours; sheet borders, surfaces, controls, and selected-month indicators use Staff Profiler branding. Reduced chart digits show compact compound values in tooltips and the Chart values panel. Choose a year or month, explore by age, fit the complete sheet, or enlarge it for reading. Five original presentation files are preserved under `vendor/lfs/reference-ui` with hashes in `vendor/lfs/presentation-manifest.json`; these references are excluded from the published build. A fictional, non-persisted verification chart is available locally at http://127.0.0.1:4186/tests/fixtures/personal-chart.html.

## WORLD LEADERS

The supplied `lettrology_people_88_records.csv` installs a separate **WORLD LEADERS** organization with 88 staff records and a People & patterns job. Full listed names (with middle initials omitted), birthdates and country/location metadata come from the CSV. Called Name initially equals the listed name. Ten missing locations stay blank and display as Not provided; separate source rows stay separate. These records are user-supplied, not a verified list of current officeholders. Locations appear in the staff list, timeline and person menu, can be searched and edited, and never enter chart or compatibility calculations. The import runs once and preserves existing records, edits and later deletions.

## Person reports and description references

**View their report** presents nine sections backed by the supplied Peter Vaughan Staff Profiler catalogue: First Name, Called Name, Destiny/Whole Name, Heart’s Desire, Day, Birth Force, Essence/PYE, Personal Year/PY and Combiner/COM. The year selector recalculates the three annual sections independently. Numbers look up their exact description first, then their actual reduction trail when the exact number has no entry. Missing data or absent descriptions display as unavailable; nothing is invented. Destiny includes all three of its original subsections, following the user’s later correction. Pinnacle, Challenge and Ultimate Goal reports are omitted.

All 941 non-red source entries were collected through the authorized editor. A spelling and grammar correction pass preserves the meaning. The personal narrative excludes unsupported health and sexuality inferences. Administrators can use **Other insights** to browse the complete corrected descriptions, without content removal, in a separate reference library with a warning. This library does not select or assess sensitive traits for a person. These texts are numerology interpretations, not verified facts about staff, and the warning is not a legal compliance certification.

The originals, collection queue, versioned backups and editorial audit are saved outside the repository in the sibling `verification` directory, with `REPORT-RECOVERY.md` as the recovery guide. No admin credentials or session data are stored in this repository. Print styling supports saving the personal report through the browser’s print dialog.

The bottom **Explore a year** section replaces the description-source panel. It shows thirteen years around the report year, with earlier/later ranges bounded by the canonical birth-to-254 chart range. Each year retains all twelve monthly chart fills and the separate PYE/PY bands from the shared indicator rules. Selecting a year opens its PYE → PY → COM narratives in a persistent panel; selecting another year replaces them, while an outside click, Close or Escape dismisses the panel. The faint red-review prompt respects reduced-motion preferences. The main report year stays independent.

All section shortcuts scroll and focus their destination inside the report. **Back to report** restores the person, report year, explorer range, selected insights and reading position after browsing Other insights. **Back to person** returns to the action menu. **Print report** opens a clean branded document preview with all nine narratives, followed by the browser print / Save as PDF action. Print styles remove the screen dialog’s positioning, transform and scrolling constraints, use A4 margins and readable point sizes, and protect headings and paragraph widows/orphans.
