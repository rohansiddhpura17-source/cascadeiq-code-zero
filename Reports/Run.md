# Running CascadeIQ V10.1

Extract the source ZIP. In the CascadeIQ folder, serve the prebuilt static app over HTTP.

    python3 -m http.server 4212 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:4212/ in Chrome with WebGL 2 enabled. Keep the window in front during capture. Scenario storage is local to each origin and browser. Export a JSON copy before switching devices or domains. For the live presentation, run the Intelligence Demo from the dashboard and allow 120 seconds. The reference comparison is 138,477 fewer affected at T+22.

## Rebuild

Use Node.js 26 and npm with the supplied lockfile. Run from the source directory.

    npm ci
    npm run build
    npm test
    node v10.test.js

The package test script covers five model files. The last command runs the sixth. Serve dist, which includes separate classic scripts, styles and assets. To recover, extract CascadeIQ-V10-recovery-101.zip to a different directory and serve its dist folder on port 4211. Do not overwrite the V10.1 source.

## Reproduce the audit

The complete ZIP includes a stability directory. In stability/release/app install dependencies as above. Install Playwright from stability so the harness can resolve it and provide the Chrome channel.

    npm install --no-save --package-lock=false playwright-core@1.66.1

The browser suite runner uses the RTK command wrapper. Install RTK or remove the two wrapper arguments from the subprocess invocation on machines without it. Run the release server on 4212 and the supplied baseline copy on 4211. In stability/release/app run the commands below. Keep the sibling QA folder and its gallery page. Browser outputs will replace evidence in this extracted copy.

    python3 ../../check.py rerun
    node ../../math.mjs
    node ../../incident-context.mjs
    node -r ../../events.cjs ../../journeys.cjs
    node -r ../../events.cjs ../../storage.cjs
    node -r ../../events.cjs ../../stress.cjs
    node -r ../../events.cjs ../../soak.cjs
    node -r ../../events.cjs ../../profile.cjs
    node -r ../../events.cjs performance.cjs v10

For matched profiling, run the last two commands separately in stability/before/app and then stability/release/app without other test sessions. Supplemental scripts in stability cover media, sizes, visual, errors, defects and engine probes. For pixels.py use NumPy and Pillow. For audit-tools/lint.cjs install eslint 9 and globals 16 in audit-tools. Browser binaries, caches, credentials and node_modules are excluded. Run the optional WebKit and Firefox probes with the matching Playwright browser versions installed. A local HTTP server suffices for the built app.
