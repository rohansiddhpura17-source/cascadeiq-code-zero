# CascadeIQ | Version 7 refinement

## Running and reviewing the build

The bundled dist folder is ready to serve over HTTP. From CascadeIQ run `python3 -m http.server 4196 --directory dist`. For development, use `npm ci`, `npm test`, `node replay-model.test.js` and `npm run build`. The incident dialog and material worker are served directly from dist. Keep these files when rebuilding. No new production packages, external services, credential files or image assets are required.

The adjacent Audit folder contains the offline comparison, measurements, per-facility checks and browser logs. Open index.html in a browser to move the comparison divider. The Version 6 checkpoint contains the deployable site and original source at commit 070dc8cd48bc30ff06123cde4d8c6bc59bb1c34e. The preservation log lists checksums of the original files. The simulation engine, graph, planning, analysis, investment, Copilot, physics, seasonal, astronomy and intelligence modules are unchanged.

## Replay fixes

The old header and its separate incident script each inserted a hospital label. Entering the viewer without actions fabricated a station outage, picked node 2 or searched for an affected hospital. The viewer also moved the live timeline on each update and reset the camera on exit. The old event chart inferred service transitions by parsing English text.

- The dashboard now resolves explicit target, selection, event, active source and latest failure, retaining node zero. A scenario change clears the live selection. The default opens Replay Center, where search and category filters work across the entire graph. Up to six recent action histories are retained in memory for the session. Nine sample incidents are marked as hypothetical.
- replay.js and the incident viewer use the original engine with a copy of the action list. Facility mode filters by numeric node ID. The service chart uses state transitions, while the event list also includes interventions. Unaffected services have a separate, explicitly hypothetical 120-minute direct outage option. No live failure is committed by this action.
- Cascade limits the event list to the source branch and downstream nodes. Complete disaster uses the original storyboard. Recovery follows recorded assignments, restarting services and restoration. Before and after shows the same instant with the engine's no-intervention flag on the left and current actions on the right. Equal sides are expected when there are no interventions. The comparison uses the current action plan. Alternative investment portfolios remain in Resilience Lab.
- The live clock and playback are suspended while the viewer owns the existing canvas. Returning releases the replay timer and scene, reinstates the previous pose, restores the active comparison, date, hour and incident, and resumes prior playback. No second WebGL renderer is created. Pause, restart, previous/next event, the time slider, facility switching, camera selection, fullscreen and presentation remain in the viewer. Selected live events can be opened from the event log.
- Service state and recorded decisions are deterministic. Particle positions, decorative traffic, shader phases and the progress of an interrupted camera flight are visual state. Returning to a previously moving camera restores the sampled view. The simulation does not reconstruct physical particle trajectories at a historic minute.

## Sign mounting and inspection

The old canopy's front face was at local z = 2.995. The old sign occupied z = 2.98 and overlapped the slab's y interval. A curb lamp was directly in the approach sightline. There was also a single 768 × 192 text canvas stretched over signs of different shapes.

The new emergency panel is mounted with a solid backing and brackets above the 0.755 canopy top. Its face is 0.068 scene units in front of the canopy edge. The central pole now sits to one side. All three hospitals and clinics use the same measured texture builder. The nine letters of EMERGENCY use a 2048-pixel-wide source where supported. Geometry aspect ratio, glyph ink bounds, padding, regional font fallback, mipmaps, anisotropy and normal depth testing apply throughout the procedural district. Identical textures are cached. The sign stays lit under backup and dims after reserve exhaustion. Ambient light can still reveal the unpowered panel. Door lighting was moved forward of the opaque facade.

The camera collects world boxes from structural instances, fits the projected width and height using the visible canvas aspect and vertical field of view, and tests several facade angles against the terrain height field. Hospitals use a front view, tanks a higher angle, towers a low pitch and the bridge a wide framing. Street mode retains a closer hospital entrance pose. Collision sweeps and terrain bounds remain active. Large or irregular groups can require manual adjustment, especially during split comparison and near tall neighbors.

## Rendering and tradeoffs

- High-DPI Native output applies device pixel ratio once and respects the existing memory limit. Split views derive projection from the visible half width. The post target rounds fractional split width upward. The HTML dashboard remains at screen resolution.
- The existing post pass adds a bounded local detail filter with a smoother response once movement stops. MSAA uses the post edge filter only as a fallback. At high supersampling the downsample supplies edge filtering. Motion blur and depth of field stay optional and are suppressed during close inspection. There is no temporal history accumulation.
- The existing material pipeline gains derivative-filtered window bars, quieter surface grain, facade detail hysteresis and view-angle-dependent water reflection. A stationary high-quality view reuses reflection results for up to 85 ms. Camera changes and split views retain the existing update path. Existing weather, shadows, physically based surfaces, vegetation, steam, lighting and service effects remain active. Train motion is decorative and follows service availability.
- Geometry, power, reserve, failure and repair displays use the same city and node coordinates. A comparison baseline excludes crew graphics from the no-intervention side. The app still uses stylized models. It has no new per-facility engineering simulation, ray tracing, temporal antialiasing or full volumetric lighting.

## Reproduction

With Chrome installed, use `npm install --no-save playwright-core`. Keep the server on port 4196. The additional tests are `node replay.test.cjs replay` and `node regression.cjs verify`. The existing browser, graphics, movie and sky suites are described in ULTRA.md. The matching capture driver in Audit/compare.cjs expects to be started in CascadeIQ with a sibling QAserver directory containing a copy of dist served at 127.0.0.1 port 4207. It builds a temporary instrumented browser bundle there. It fixes the random seed, calendar day and the listed comparison poses without changing the published build. A fresh run overwrites its chosen image prefix. Preserve the evidence folder before rerunning.

