# CascadeIQ V10.1

Explore the cascading effects of infrastructure outages in a fictional 3D city. Select a facility or disaster, advance the timeline and compare recovery strategies across 73 facilities.

## Quick start

Serve the included build from the repository root.

```sh
python3 -m http.server 4212 --bind 127.0.0.1 --directory dist
```

Open [CascadeIQ locally](http://127.0.0.1:4212/) in a WebGL 2 browser. To rebuild and run the model tests, use Node.js 26 and npm.

```sh
npm ci
npm run build
npm test
node v10.test.js
```

The [V10.1 release](https://github.com/rohansiddhpura17-source/CascadeIQ/releases/tag/v10.1) includes the complete QA workspace, screenshots, recordings, source ZIP and V10 recovery checkpoint. Extract the complete package before running supplemental scripts in `stability/`, which rely on the paired directory structure described in [Run.md](Reports/Run.md).

See the [audit](Reports/Audit.md), [feature coverage](Reports/Features.csv) and [known limitations](Reports/Defects.csv). The following notes describe earlier versions.

---

# CascadeIQ Ultra v9

Nayapur is a fictional city. All facilities, coordinates, populations, supply assignments and demand rates are synthetic. The platform is for visual education and scenario exploration.

## Run the included build

From this directory run `python3 -m http.server 4198 --directory dist --bind 127.0.0.1` and open http://127.0.0.1:4198/ in a WebGL2 browser. The production assets are bundled. Use an HTTP server for the analysis workers.

1. Open **Demo Center**. The city feature starts a three-minute tour with the chosen disaster. The facility list has search, category, status and recent filters. Select a facility for its live preview, operating data and lesson controls.
2. For the waste lesson choose **Waste management → Eastern Works**, Waste collection and Complete lifecycle. Choose 60 seconds for the six ten-second phases, including the final repair and reopening.
3. To test isolation, select **Infrastructure → City Hospital**, choose Water and use **Start disruption**. Advance the dashboard time. Add Telecom, then restore Water by itself. The service buttons expose individual supplies and the reason panel projects recovery. **Restore service** in the original dashboard clears all local restrictions.
4. **Replay Center** reconstructs action history. Demos use an independent timeline. Leaving a demo restores the original actions, clock, selection, camera, settings and playback flag. Previously visited facility IDs are saved locally. Optional narration uses the browser's speech synthesis implementation.

## Engineering notes

- `services.js` builds 730 directed input records, including local sources. Quantities use normalized capacity. The engine steps through discrete minutes and reads committed upstream values. A service can be available at the point of use while the feed is offline. The panel separates effective supply from grid, pressure and signal.
- `engine.js` maintains independent expiry times, repair actions, history and recorded causes. Status summarizes the facility for older dashboard components. The dashboard counts population without operations once per site. Demo counts also describe the population served by partially impaired sites. These are synthetic service areas, with one population per facility.
- Water uses liters and per-minute flow. Storage is capped at tank capacity. Consumers draw at max(2, 0.06 × population) L per modeled minute at nominal demand. A low-pressure line leaks up to 1% of nominal demand. Supply and consumption are separate from the lighting calculation.
- Households generate 0.00048 kg per modeled resident per minute. Collection moves mass out of neighborhood storage and into processing inventory. Processing then removes it once. Eastern Works hosts sorting alongside industrial production. Emergency Dispatch supports a temporary overflow route at up to 22% of nominal processing. The storage readout uses a fictional 5,000 kg reference capacity.
- The access model uses 3 km local and 6 km bridge diversions at 20 km/h, with additional communication delays. Vehicles merge around local works. Trains and the bridge have separate animation controls. This is a district simulation with representative traffic and collection vehicles. It does not calculate a street-by-street route for each resident.
- `city3.js`, `district.js`, and `environment.js` render the effective service values. Network pulses, physical road details, signs, generator lamps, storage and operating equipment use separate controls.
- `demoPlan.js` builds timed shots and real engine actions from the registry. `demos.js` hosts the active WebGL canvas, captions, causes and isolated playback, resolving its initial facility target via `replay.js` rather than a fixed hospital ID. The city comparison uses T+39 on the left and the advancing restored state on the right.
- `v9` preserves manual weather selections across season and region changes, expands weather choices to 19 (adding Drizzle alongside Snowfall and Automatic across all six seasons), keeps lightweight rain streaks and cloud cover visible on low graphics presets while clearing cleanly on Clear sky, differentiates Heatwave from Sunny in the sky shader, adds a live rotating Cyclone Radar HUD inset, stabilizes the camera during earthquakes while driving coherent whole-building structural sway (holding on pause, reproducing on replay and clearing on reset), preserves in-flight camera destinations across replay transitions, refines progressive post-recovery flood drainage, and upgrades citywide 3D signage mounting, PBR materials, CAS sharpening and facility camera framing.
- Earlier release notes are in REFINEMENT.md, ULTRA.md and GRAPHICS.md. The v8 checkpoint archive is preserved separately in `../v8-checkpoint.zip`.

## Reproduce tests

Run `npm ci`, `npm run build` and `npm test`. For browser tests install Chrome, run `npm install --no-save playwright-core@1.66.1`, create a sibling Results directory, serve the app on 4198 and run `sh suite.sh`. The suite takes several minutes, including both full-length tours. Serve the separate v7 checkpoint on 4196 and run `node measure.cjs before` for comparison. Browser tests require GPU support for the main run. See the separate verification report and Results directory for recorded checks and screenshots.
