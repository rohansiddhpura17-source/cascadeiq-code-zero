# CascadeIQ Ultra | Model and verification notes

Nayapur is fictional. This is an educational dependency simulation. Its results have no validated engineering or emergency planning accuracy.

## What changes the results

The existing 73-node graph and minute-based decision model determine service impacts. Scenario, elapsed minutes, scheduled actions, repairs and investments affect the graph. Vehicle positions, fragment contacts, lighting and water shaders never decide a facility failure. Rewinding the timeline reconstructs the service model. Atmospheric particles and traffic evolve in display time and need not replay pixel for pixel.

## Calculated models

- **Sky** — solar.js uses a synthetic location at 23.18° N, 72.70° E, Asia/Kolkata (UTC+05:30). The [NOAA solar equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) inform the fractional-year equation of time and hour angle. A seasonal longitude approximation and 23.4393° tilt yield declination. The horizon crossing uses −0.833°. Altitude and azimuth determine the light vector. Day length follows the calendar date even if a different weather season is selected.
- **Exclusive visibility** — only the daylight branch can emit sunlight. Moon and stars fade away between −6° and −2°, leaving a twilight gap. The sun fades in from the horizon and reverses at dusk. A common state drives the sky, light direction, reflection refresh and shadow changes. Lunar position is an artistic approximation opposite the sun. This rule intentionally excludes daytime moons.
- **Dynamics** — 10 m per scene unit, seconds for motion, gravity 9.81 m/s². A fixed accumulator supports 30, 60 or 90 Hz, limiting catch-up to 150 ms per update. Traffic interpolates previous and current distance. Debris uses semi-implicit integration, quadratic drag, mass, partial submergence, buoyancy, contact friction and restitution. Substeps sweep the sampled building and terrain height field. The camera uses spatial buckets, expanded boxes, ray segments and 1.7 m walking height. This is a reduced collision model without arbitrary rigid-body rotation or all-pairs contact solving.
- **Roads** — traffic.js integrates acceleration and displacement on left-side circuits. Safe distance includes 0.76 s reaction time and v²/(2μg), with wet-road friction. Corner speed depends on radius and available lateral acceleration. Local spatial buckets detect nearby traffic. Signals, emergency vehicles behind, road blocks and sampled water deeper than 0.32 m constrain driving. Steering and wheel travel animate the model. Routes are level loops with limited priority behavior. There is no road grade solver, citywide rerouting, complete lane changing or guarantee against all overlaps.
- **Flooding** — dynamics.js exchanges depth between neighboring cells on a 121 × 121 grid with 10 m spacing. The transfer uses free surface difference and √(gh), with bounded outgoing flux. Each transfer has an equal debit and credit. The initial incident field, external inflow, rain, drainage and timeline resets change total volume. The display advances 0.32 simulated seconds per 0.08 s update for visibility. Terrain and impermeable blocks are synthetic. The model computes hydrostatic pressure ρgh and fragment buoyancy ρgV. It omits momentum transport and calibrated hydrology.
- **Earthquake** — three illustrative mass and frequency classes use mx″ + cx′ + kx = F(t), damping ratio 0.12 and frequencies 2.1, 1.48 and 0.88 Hz. Building sway uses this response. Ground shake, dust, damage and cracks are presentation cues. There is no structural failure prediction.
- **Atmosphere** — rain uses gravity and terminal-speed drag with wind displacement. Wetness and drainage evolve with weather. Thunder delay uses distance / 343 m/s. The sky approximates Rayleigh and Mie scattering. Haze uses exponential-squared scene fog. Cloud layers, lightning, splash particles, vegetation, silhouettes, window interiors and reflected highlights are visual approximations.

## Graphics and interaction

Three.js renders procedural district and facility details with instancing and distance limits. Materials use standard PBR, asphalt normals and roughness. A worker streams 2K road color and, on eligible Maximum hardware, 4K color and an 8192 × 1024 single-channel skyline for glass. This is a selective texture budget. Details vary by building category and viewing distance. Individual interiors and every decorative collision shape are incomplete.

The pipeline uses capability-limited HDR targets, tone mapping, soft directional shadows, depth-based ambient occlusion, water reflection, wet screen-space reflections, bloom, FXAA and optional MSAA. Above five million pixels MSAA falls back to FXAA. Light shafts use screen samples. Missing techniques include cascaded shadows, full volumetric transport and GPU block-compressed textures. Reflections can miss objects outside the view. Contact, clipping, LOD transitions and aliasing can remain visible.

Pointer feedback begins on press. Stable controls, cancellation of analysis work, key release/blur handling, shader warmup, reduced background drawing in dialogs and input-aware frame scheduling reduce stalls. Use Automatic or High for a live demo. Maximum emphasizes detail and can fall below 30 FPS. Open Settings and enable Performance monitor for the submitted frame rate, average, frame time, resolution, draws, triangles and latest input timing.

## Browser verification

Run the server at port 4196 as described in README.md. With Chrome and playwright-core installed, use npm test and the browser.test.cjs commands there. Additional commands are node sky.test.cjs sky, node movie.test.cjs, node graphics.test.cjs settings, node graphics.test.cjs disasters, node inspect.cjs detail, node verify.cjs after, node verify.cjs load and node gallery.test.cjs. These write to the adjacent Ultra directory. Preserve the evidence before rerunning. For a fresh baseline run verify.cjs against the prior HD server with argument before.

The adjacent Ultra folder includes an offline comparison page and raw measurements. The final run uses a 1320 × 810 Chrome viewport and five-second requestAnimationFrame sampling after 2.8 seconds of settling. Rates are reciprocal mean callback intervals. The in-app meter separately samples submitted frames. Neither measures GPU presentation time. The tests use one machine, with no cross-device guarantee.

| Scene | HD FPS | Ultra build FPS | HD / Ultra p95 interval ms |
|---|---:|---:|---:|
| High midday |60.0|60.0|16.7 / 16.8|
| High cyclonic weather |59.8|60.0|16.8 / 16.7|
| High aerial |60.0|60.0|16.7 / 16.7|
| High street |60.0|60.0|16.7 / 16.7|
| Cinematic |40.1|40.3|33.4 / 33.4|

High used 1777 × 1166. Cinematic used 3555 × 2332. Small differences fall within ordinary run variation. Each run recorded 27 pointer, input or key events including scripted input. Median event timestamp to next animation callback fell from 18.7 to 12.8 ms, p95 from 367.4 to 66.4 ms and worst from 629.8 to 132.7 ms. Actual visible feedback within 50 ms and universal sub-100 ms latency remain unverified. The earlier optimization pass is retained in initial-pass.txt. Settings and coverage logs include concurrent tests and should be excluded from performance comparisons.

The isolated T+23 incident snapshots measured 60.0 FPS for High flood, earthquake and cyclone, and 37.1 FPS for Maximum cyclone. See load.txt for raw frame measurements. The timeline was held while weather and 3D effects animated. These figures exclude the initial incident selection, first shader compilation and continuous planning workload.

## Coverage and limits

- Sky tests inspected all 12 requested clock times on January, March, June, September and December 21, 2026. At both exact boundaries and one second either side, the expected Sun, Twilight or Moon state was exclusive. The independent Node sweep covered 527,040 minute samples. Chrome checked accelerated time, all ten camera modes, WASD, arrows and fullscreen.
- The model suite checked all nine scenarios, 36 timed tour configurations, obstacle sweeps, 45 recovery plans, forecasting, three languages, eight investments, optimizers, water volume, damping, debris contact, fixed steps and 144 moving vehicles over 40 seconds. Minimum sampled center distance was 6.2 m. This check cannot certify body clearance in all configurations.
- Chrome covered the nine scenarios, six seasonal overrides, all seven presets and 25 graphics fields, five intelligence modules, repair application and exported JSON. The 120-second Intelligence Demo reached the final comparison and replay controls. The 90-second cinematic ran at 10× and restarted. The guided incident overlay was opened and closed. The 36 configurations were checked at the model level.
- These are sampled functional checks across the upgrade. Some checks preceded the final rendering optimization. Coverage does not establish that every contextual control, presentation branch or device combination has been exercised. No automatic test proves the absence of every visual artifact.
- The detail test also cycled 18 weather choices, all three regions, five clock rates, nine tuning sliders and their reset. It exercised zoom, home, sound toggle, speed, playback, rewind, restart, drag, wheel and blur reset. Audio output quality was not assessed.
