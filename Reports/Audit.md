# CascadeIQ V10.1 · Production Stability Edition

**Release decision** — Local build and tested critical flows passed. See Deployment.md for publication status. Use a desktop Chrome window for the demonstration. Keep the recording tab visible. The city and all outcomes are fictional.

## Audit scope

The published V10 source at commit 7a2cf618aa2cf2555304853ebc7497910582aa35 was recovered to a separate checkout. Files.csv lists SHA-256 hashes for 95 baseline and 96 release files, excluding installed dependencies and Git metadata. One file was added and 23 were modified, including generated bundles and regression checks. The V10 recovery ZIP remains separate. The original working files were preserved.

All 72 JS and CJS files went through automated static inspection. Remaining lint messages are test globals injected before navigation, a classic script global and Three.js development hooks. See QA/lint.txt. Manual source review focused on changed code and failure paths. Full human line-by-line inspection of every file and bundled dependency was not completed.

Defects.csv records 13 findings including two storage risks found by code inspection. Twelve have targeted corrections and one has partial coverage. No unresolved P0 or P1 issue was reproduced in the final tested paths. The partial item is English wording in some Hindi and Gujarati explanations, generated labels and reports. Proper names also remain in English. This audit cannot establish that all possible failures have been eliminated.

## Interaction coverage

Controls.csv has 992 distinct runtime identifiers. 437 received an input, change or click event, including 216 with browser-trusted input. Other invocations include programmatic stress exercises. The remaining 555 were only observed. A key combines tag with command, field, ID or fallback caption. Dynamic labels can produce multiple keys for one control. Repeated controls can share a key. These are measured identifiers, not an exact count of unique semantic controls. Receipt of an event alone does not prove the outcome. Features.csv maps functional checks to modules including all 16 V10 enhancements.

## Regression runs

The baseline passed all 29 scheduled suites. Release pass one returned 27 of 28 successful exits. A gallery check started before two image files existed. It passed on retry after the producers completed. Pass two ran the gallery last and passed 28 of 28. Both early demo runs reached the end but showed a premature zero in the investment comparison under load. The original test checked chapter progression. I strengthened it to check the actual V10 difference of 138,477 at T+22 as well as the dashboard return. After starting an isolated calculation earlier and matching it by schedule and budget, two complete 120-second checks passed, including the nine-suite targeted repeat. The earlier 20-minute soak precedes that last tour correction. QA/tests.tsv includes timing and exit codes for the broad and targeted passes. QA/extra.log records the final auxiliary run.

The summary counts distinct checks once, using the latest result for each. The eight model checks are the six JS suites, math.mjs and incident-context.mjs. The 33 Chrome browser checks comprise 22 scheduled browser suites, performance.cjs and ten additional scripts covering defects, injected failures, stress, viewport sizes, visual captures, journeys, storage, media, the soak and gallery decoding. All 41 completed successfully. Profiles, repeats, screenshot frames, simulated minutes, and cross-engine probes are separate. Firefox failed to launch before app execution. Edge and native Safari were not run.

### End-to-end evidence

| Journey | Observed result | Log under QA |
|---|---|---|
|1|Power outage, hospital focus, X-Ray, service restoration and empty timeline|journeys.txt|
|2|Cyclone and power event at T+48, community and heat layer enabled, 203,406 affected|journeys.txt|
|3|Forecast closed with identical minute, score, population and actions|journeys.txt|
|4|Investment allocated, two outcomes, score and PDF|Portfolio.pdf|
|5|AI evidence linked to corresponding highlighted facility|journeys.txt|
|6|Saved minute restored, replay started, JSON copied back and copy removed|journeys.txt|
|7|Cinematic pause, camera command via simulator API, resume, fullscreen, restart, exit|journeys.txt|
|8|Hospital, station and water target IDs matched, plus all 73 in stress|finalstress.txt|
|9|Hindi and high contrast active at T+48, preferences reset|journeys.txt|
|10|120 seconds, 138,477 fewer affected at original peak, original minute restored|tour.txt and p3browser.test.cjs-demo.txt|
|11|Cancel then restart, download and play saved WebM to end|storage.txt|
|12|One-crew limit, five strategies, applied plan, T+180 score 100 with zero affected|Recovery.pdf|

math3.txt covers 364 runs and 65,884 minute checks with full V10 history comparisons, seeded replay, all 73 services, nine scenarios, 36 simultaneous and delayed pairs and selected larger sets. The harness also evaluates 114 weather and season combinations at six hours and imports a V10 fixture. This is regression evidence against V10 and explicit invariants, without real-world validation. Synthetic storage checks used disposable profiles. Existing user records were never read or migrated.

## Performance and responsiveness

Values run from V10 to V10.1. Three runs per build in alternating order used the same Chrome harness and preset 2. Every scene contributes equally. See Performance.csv for all 18 samples and Latency.csv for individual clicks.

| Metric | V10 → V10.1 |
|---|---|
|Mean FPS|56.00 → 55.02|
|City FPS|57.98 → 59.31|
|Failure FPS|59.20 → 59.13|
|Investment comparison FPS|50.83 → 46.61|
|Mean scene-end JS heap, decimal MB|84.57 → 83.99|
|Zoom input to animation callback, mean ms|15.38 → 13.60|
|Page load event, mean ms|596.7 → 541.6|
|180-minute model, mean ms|9.0 → 8.9|
|42 clicks, median ms|17.0 → 14.9|
|42 clicks, p95 ms|53.2 → 34.4|
|42 clicks, maximum ms|67.5 → 43.4|
|First observed render ms|670.1 → 457.4|
|Longest observed interaction event ms|80.0 → 48.0|
|Total long-task time above 50 ms|430.0 → 271.0|

The separate 42-click profile visits navigation, settings, score, library, zoom and home at T+120. The median met the 50 ms target. Callback timing is a proxy for visual response, not a measurement of display scanout, field INP or completion of background work. Startup tasks above 50 ms remain. Comparison mode renders two high-detail views and showed frame-rate variability. Comparison samples were 59.31, 47.03 and 46.13 FPS in V10 versus 44.78, 45.09 and 49.94 in V10.1. The 4.22 FPS lower mean warrants checking the presentation machine. The sample ranges overlap and the data cannot identify a cause. One local Mac cannot establish performance on stage hardware. No graphics settings were reduced for the release.

## Memory and reliability

The 41 snapshots span 1200.0 seconds. JS heap moved from 85.1 to 77.5 MB, peaking at 96.4 MB. Canvas count stayed at one. Final renderer counters were 211 geometries, 36 textures and 51 programs. The soak showed no sustained growth at comparable states. JS heap excludes GPU allocations and native memory. There was no exhaustive listener, retained-object, URL or GPU leak proof.

The stress harness exercised 100 cycles each of selection, navigation, home, restart, pause and timeline movement, 114 climate changes, 50 settings changes, 50 comparison pairs, 73 replay targets, ten camera modes and three fullscreen transitions. The storage harness repeated five temporary file round trips. Forced WebGL loss restored rendering and input. Chrome emitted three stale-context disposal warnings per injected recovery. Baseline empty-texture warnings did not recur. The earlier two missing-file errors came from the gallery ordering issue. See events.jsonl. No unexplained application exception remained in the passing runs.

## Compatibility and limits

| Environment | Evidence |
|---|---|
|Chrome 159.0.8154.112, macOS|Primary headless WebGL runs and emulated touch|
|Playwright WebKit 27.2|390 × 844 touch smoke, Builder, persistence and language passed|
|Playwright Firefox|Profile folder unavailable with both temporary and persistent contexts. No app result|
|Native Safari, Edge, iOS, Android, Windows and low-memory devices|Unverified|
|Viewport emulation|15 sizes from 320 × 568 to 3840 × 2160 plus two landscape sizes and seven zoom-equivalent sizes in three languages. 72 layout checks passed. Native browser zoom remains unverified|

Open QA/Comparison.html for 44 matched pairs. Full-resolution image arrays were checked for dimensions, contrast and differences. Human review used contact sheets and selected enlarged views. Pixel equivalence is inappropriate for moving clouds, shadows, camera transitions and time. Some off-screen content, all possible camera paths, actual screen readers, exact contrast ratios, keyboard-only traversal, physical touch, reduced power modes and formal WCAG compliance remain unverified.

Six sample PDFs were rasterized into 18 pages for inspection. Samples include Hindi and Gujarati. Exported PDF pages use raster graphics, limiting text selection and assistive technology. WebM checks covered 10, 30, 60 and 90 seconds at selected resolutions spanning 720p to 1440p. The encoder and scene load determine actual frame rate. The short and long samples were played through in Chrome. This does not cover every codec, device or length and quality pairing.
