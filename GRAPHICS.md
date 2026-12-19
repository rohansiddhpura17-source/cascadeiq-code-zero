# CascadeIQ graphics upgrade

## Using the build

The original Three.js simulator and its 73 fictional nodes are included. From this directory run `python3 -m http.server 4193 --directory dist` and open http://localhost:4193/. Use the gear in the header for the graphics preset and individual controls. Choose Camera views → Skyline · Sun and moon, then use the IST weather and date controls to inspect the sky. Try the street camera near the power station or select a facility to inspect it. Use Automatic on unfamiliar hardware and reduce shadow or reflection quality first if motion stutters.

## Rendering

- An offscreen WebGL2 pass uses a floating-point buffer when supported. The final shader applies highlight compression and outputs display colour. HDR here refers to internal lighting precision. Output is standard dynamic range.
- Optional FXAA and hardware multisampling reduce edge aliasing. Four-kilopixel rendering switches to FXAA to limit memory use. The viewport keeps its own proportions. Full HD, QHD and 4K refer to pixel budgets, so dimensions change with window shape.
- The shader includes depth-based ambient occlusion, a short screen-space ray march for low wet surfaces, a bloom kernel, camera-motion reprojection and focal blur. The river uses a separate planar reflection with animated ripples. Screen-space effects cannot recover objects outside the frame.
- A shader dome adds layered procedural clouds, star fields, a cratered lunar texture, phase shading and time-dependent sky colours. Sun and moon use the simulation clock and date. Lighting is artistic and approximate. Clouds use layered noise and light shafts use screen sampling. There is no volumetric fluid simulation or physically accurate underwater refraction.
- Directional shadows refresh at intervals that depend on quality. Anisotropic filtering follows the device limit. Batches use spatial sectors, frustum tests, distance thresholds and pooled instances. Automatic measures rendering rate and can reduce pixel ratio and quality. Fixed presets may consume substantial GPU memory.
- Original assets include an indexed glTF binary rooftop crown loaded after initial rendering, a compressed procedural concrete texture, a lunar atlas and generated asphalt colour, roughness and normal maps. Run `node landmark.js` with the project's Node 26 environment to regenerate the GLB and PNG. They are included in dist.

## City and simulation

- Additional architecture includes rooftop air conditioning, dishes, water tanks, solar panels, balcony rails, staircases, cooling tower ribs, a bus shelter, a civic and police frontage, a school portico, fire bays, a mall and shops. These are visual details. They do not introduce new dependency nodes.
- The fleet contains ten vehicle variants with left-hand circuits, timed intersection phases, turns, acceleration and braking, wheel hubs at close range, emergency beacons, indicators and night headlight pools. Traffic is illustrative. There is no general collision-free traffic routing model.
- Ground surfaces include concrete joint patterns, asphalt grain, crossings, alternating kerbs, drain slots and wet patches. Tree crowns and shrubbery have procedural leaf patterns, wind response and seasonal colour changes.
- Rain includes wind-aligned streaks, pavement and roof splashes, edge drips and river ripples. Storm flashes include branching lightning. Seasonal mist, ambient lighting and sky conditions follow the existing weather system.
- Flooding uses the scenario water level and incident extent. Earthquake motion is attenuated by distance from the epicentre and accompanied by cracks, dust and debris. Cyclones use rotated clouds, rainfall and wind-driven vegetation. Power, transport, water and telecom service changes use status-driven windows, signals, traffic, barriers, tank levels and relay rings. Multiple-failure and blackout scenarios combine these effects.
- The camera adds eased zoom and a dedicated sky view. Street level now looks along the road at the power station. The same terrain and collision checks still apply.

## Verification

Chrome ran locally in a 1320 × 810 window with a 1003 × 658 city viewport. The following are short live-counter readings after selecting each preset. Each preset had approximately 4.5 seconds to settle. The counter counts submitted animation frames. These are neither sustained GPU benchmarks nor a guarantee for other machines.

| Preset | Internal city buffer | FPS |
| --- | --- | ---: |
| Low | 982 × 644 | 30.0 |
| Medium | 1003 × 658 | 30.0 |
| High | 1777 × 1166 | 60.0 |
| Ultra | 2370 × 1555 | 60.0 |
| Cinematic | 3555 × 2332 | 35.8 |
| Automatic | 1424 × 934 | 60.0 |

A cyclone test sampled 22.4 FPS. A custom 4K-budget configuration with every effect enabled sampled 15.9 FPS. A 30 FPS minimum is not guaranteed. Separate laptop, mobile GPU and long-duration thermal testing were not performed.

Automated Chrome runs selected all six presets and every option in all 17 controls. Tests checked selections, rendered frames and browser errors. They did not prove perceptual quality independently for every combination. Other runs covered daytime, night, storms, rain, the nine incident types, all six season selections, aerial and street views, split previews, multilingual assistant prompts, recovery application and JSON export. Logic tests covered all nine scenarios, 36 timed tours, camera terrain sweeps, forecast isolation and 45 recovery plans.

For reproduction, use the browser test setup in README.md, create a sibling Graphics directory and run `node graphics.test.cjs` with one of `after`, `settings`, `sky` or `disasters`. The before images came from the previous local intelligence build. Screenshots capture the browser output at its displayed size. Only the street pair intentionally changes camera pose.

