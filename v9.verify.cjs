const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const port = process.env.PORT || 4200;
const outDir = path.resolve(__dirname, '../QA');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1320, height: 810 } });
    const errors = [];
    p.setDefaultTimeout(90000);
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(-300)); });

    await p.goto(`http://127.0.0.1:${port}/`);
    await p.locator('#map canvas').waitFor();

    const cmd = x => p.locator(`[data-cmd="${x}"]`).first().click();
    const sel = (x, v) => p.locator('#' + x).selectOption(String(v));
    const close = () => p.locator('dialog[open] [data-cmd=close]').first().click();
    const report = {};

    // 1. Complete Signage Audit
    const signs = await p.evaluate(() => closeupAPI.ui.signAudit);
    assert(signs.length >= 33, `Expected >=33 signs, got ${signs.length}`);
    assert.equal(signs.filter(s => s.text === 'EMERGENCY').length, 3);
    for (const s of signs) {
      assert(s.padX > 0 && s.padY > 0, `Sign padding failed: ${s.text}`);
      assert(Math.abs(s.height - s.width * s.h / s.w) <= 0.501, `Sign aspect failed: ${s.text}`);
      if (s.text === 'EMERGENCY') {
        assert.equal(s.width, 2048);
        assert(s.y - s.h / 2 > 0.755, 'EMERGENCY canopy clearance failed');
      }
      if (s.text.includes('IMAGING') || s.text.includes('WARDS')) {
        assert(s.y - s.h / 2 > 1.5, 'Hospital wing sign vertical clearance failed');
      }
    }
    fs.writeFileSync(
      path.join(outDir, 'Signage.csv'),
      'text,texWidth,texHeight,padX,padY,x,y,z,w,h\n' +
        signs.map(s => `"${s.text}",${s.width},${s.height},${s.padX.toFixed(1)},${s.padY.toFixed(1)},${s.x},${s.y},${s.z},${s.w},${s.h}`).join('\n')
    );
    report.signage = { count: signs.length, emergency2048: 3, pass: true };

    // 2. Manual weather survives season & region changes + all 19 weathers & 6 seasons
    await cmd('env');
    await sel('envRate', 0);
    await sel('weather', 2); // Heavy rain
    for (const s of [1, 2, 3, 4, 5, 6, 0]) {
      await sel('season', s);
      assert.equal(await p.locator('#weather').inputValue(), '2', `Season ${s} reset manual weather`);
      assert.equal(await p.evaluate(() => closeupAPI.ui.weather), 2);
    }
    for (const r of [1, 2, 0]) {
      await sel('region', r);
      assert.equal(await p.locator('#weather').inputValue(), '2', `Region ${r} reset manual weather`);
    }
    const weatherCount = await p.locator('#weather option').count();
    assert.equal(weatherCount, 19, `Expected 19 weather choices, got ${weatherCount}`);
    const weatherRows = [];
    for (let w = 0; w < 19; w++) {
      await sel('weather', w);
      await p.evaluate(() => { closeupAPI.ui.sync = true; });
      await p.waitForTimeout(90);
      const snap = await p.evaluate(idx => {
        const { ui } = closeupAPI;
        return [idx, document.querySelector('#weather option:checked').textContent, ui.cover, ui.raining, ui.snow, ui.heat];
      }, w);
      weatherRows.push(snap);
    }
    await close();
    fs.writeFileSync(
      path.join(outDir, 'Weather.csv'),
      'index,name,cloudCover,rainIntensity,snow,heat\n' +
        weatherRows.map(r => `${r[0]},"${r[1]}",${Number(r[2]).toFixed(2)},${Number(r[3]).toFixed(2)},${r[4]},${Number(r[5]).toFixed(1)}`).join('\n')
    );
    report.weather = { choices: weatherCount, seasonsVerified: 6, survivedSeasonChange: true };

    // 3. Heatwave vs Sunny sky pixel distinction
    await cmd('settings'); await sel('preset', 2); await close();
    await cmd('views'); await cmd('view9'); // Skyline · Sun and moon
    await p.waitForTimeout(1900);
    async function captureSkySample(w, file) {
      await cmd('env'); await sel('season', 2); await sel('weather', w);
      await p.locator('#hour').evaluate(e => { e.value = 13.5 * 60; e.dispatchEvent(new Event('input', { bubbles: true })); });
      await close();
      await p.evaluate(() => { closeupAPI.ui.sync = true; });
      await p.waitForTimeout(900);
      const buf = await p.screenshot({ path: path.join(outDir, file) });
      return p.evaluate(async b64 => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + b64;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = 240; c.height = 90;
        const g = c.getContext('2d');
        g.drawImage(img, 180, 90, 720, 270, 0, 0, 240, 90);
        return Array.from(g.getImageData(0, 0, 240, 90).data);
      }, buf.toString('base64'));
    }
    const sunnyPixels = await captureSkySample(7, 'v9-sunny-sky.png');
    const heatPixels = await captureSkySample(13, 'v9-heatwave-sky.png');
    let diffSum = 0, rgbCount = 0;
    for (let i = 0; i < sunnyPixels.length; i += 4) {
      diffSum += (Math.abs(sunnyPixels[i] - heatPixels[i]) + Math.abs(sunnyPixels[i + 1] - heatPixels[i + 1]) + Math.abs(sunnyPixels[i + 2] - heatPixels[i + 2])) / 3;
      rgbCount++;
    }
    const meanSkyDiff = +(diffSum / rgbCount).toFixed(2);
    assert(meanSkyDiff > 10, `Heatwave sky too close to Sunny: mean RGB diff = ${meanSkyDiff}`);
    report.heatwaveSky = { meanRgbDeltaVsSunny: meanSkyDiff, pass: true };

    // 4. Low-quality preset renders rain & clouds, and Clear removes both
    await cmd('views'); await cmd('view0'); await p.waitForTimeout(1800);
    await cmd('settings'); await sel('preset', 0); await sel('rain', 0); await sel('cloud', 0); await close();
    await cmd('env'); await sel('weather', 2); await close();
    await p.evaluate(() => { closeupAPI.ui.sync = true; });
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(outDir, 'v9-low-rain.png') });
    const lowRainState = await p.evaluate(() => ({
      raining: closeupAPI.ui.raining,
      cover: closeupAPI.ui.cover
    }));
    assert(lowRainState.raining > 0.7 && lowRainState.cover > 0.85, 'Low preset failed to activate rain/clouds');
    await cmd('env'); await sel('weather', 0); await close();
    await p.evaluate(() => { closeupAPI.ui.sync = true; });
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(outDir, 'v9-low-clear.png') });
    const lowClearState = await p.evaluate(() => ({
      raining: closeupAPI.ui.raining,
      cover: closeupAPI.ui.cover
    }));
    assert.equal(lowClearState.raining, 0);
    assert.equal(lowClearState.cover, 0);
    report.lowPresetWeather = { lowRainState, lowClearState, pass: true };

    // 5. Rotating Cyclone Inset visibility
    await cmd('settings'); await sel('preset', 2); await close();
    assert.equal(await p.locator('#cycloneInset').isVisible(), false);
    await cmd('env'); await sel('weather', 15); await close();
    await p.waitForTimeout(450);
    assert.equal(await p.locator('#cycloneInset').isVisible(), true);
    const cycloneText = await p.locator('#cycloneInset').innerText();
    assert.match(cycloneText, /CYCLONE RADAR/);
    await p.screenshot({ path: path.join(outDir, 'v9-cyclone-inset.png') });
    await cmd('env'); await sel('weather', 0); await close();
    await p.waitForTimeout(250);
    assert.equal(await p.locator('#cycloneInset').isVisible(), false);
    report.cycloneInset = { visibleInCyclone: true, hiddenInClear: true, text: cycloneText.replace(/\n+/g, ' · ') };

    // 6. Camera destination preserved across replay when replay or scenario starts mid-transition
    await cmd('home'); await p.waitForTimeout(1800);
    await p.evaluate(() => { closeupAPI.ui.sel = 15; closeupAPI.camera('focus', closeupAPI.nodes[15]); });
    await p.waitForTimeout(180); // mid-flight to Power Station!
    const expectedDest = await p.evaluate(() => closeupAPI.ui.captureView());
    await p.locator('#demo .cinBtn').click();
    await p.locator('#film[open]').waitFor();
    await p.locator('#film .exit').click();
    await p.waitForTimeout(220);
    const restoredFocus = await p.evaluate(() => closeupAPI.ui.captureView());
    assert(Math.hypot(restoredFocus.position.x - expectedDest.position.x, restoredFocus.position.y - expectedDest.position.y, restoredFocus.position.z - expectedDest.position.z) < 0.05);

    // Also test starting a scenario during a street-to-aerial camera transition (reset() sets destination to home)
    await cmd('views'); await cmd('view4'); await p.waitForTimeout(220); // mid-flight to street!
    await p.locator('#actions [data-cmd=scenario]').click();
    await sel('case', 0);
    await cmd('start');
    await p.locator('#film[open]').waitFor();
    await p.locator('#film .exit').click();
    await p.waitForTimeout(220);
    const restoredHome = await p.evaluate(() => {
      const v = closeupAPI.ui.captureView();
      const dx = v.target.x - v.position.x, dy = v.target.y - v.position.y, dz = v.target.z - v.position.z;
      const len = Math.hypot(dx, dy, dz);
      return { pos: v.position, target: v.target, dirY: dy / len };
    });
    assert(Math.hypot(restoredHome.pos.x - 24, restoredHome.pos.y - 23, restoredHome.pos.z - 57) < 0.05);
    assert(restoredHome.dirY < -0.25, `Restored camera aimed upward: dirY=${restoredHome.dirY}`);
    await cmd('scenario'); await cmd('clear');
    report.midFlightReplayRestore = { focusPreserved: true, scenarioHomePreserved: true, dirY: +restoredHome.dirY.toFixed(3), pass: true };

    // 7. Earthquake: 0 camera drift across 32 frames, 66 building window facilities moving, pause holds, replay reproduces, reset clears
    await cmd('home'); await p.waitForTimeout(1900);
    await p.locator('#actions [data-cmd=scenario]').click();
    await sel('case', 2); // Earthquake
    await cmd('start');
    await p.locator('#film[open]').waitFor();
    await p.locator('#film .exit').click();
    await p.waitForTimeout(150);

    const quakeCheck = await p.evaluate(async () => {
      const { ui } = closeupAPI;
      // Wait 2 frames for camera & scene settle
      const nextFrame = () => new Promise(r => requestAnimationFrame(r));
      await nextFrame(); await nextFrame();

      const camStart = ui.captureView();
      let maxPosDelta = 0, maxTargetDelta = 0;
      const movedWindowIds = new Set();
      const movedRoofIds = new Set();

      // Collect all InstancedMeshes with userData.items from scene via signMeshes[0].parent
      const rootScene = ui.signMeshes[0].parent;
      const instanced = rootScene.children.filter(o => o.isInstancedMesh && o.userData?.items);

      for (let f = 0; f < 32; f++) {
        await nextFrame();
        const now = ui.captureView();
        maxPosDelta = Math.max(maxPosDelta, Math.hypot(now.position.x - camStart.position.x, now.position.y - camStart.position.y, now.position.z - camStart.position.z));
        maxTargetDelta = Math.max(maxTargetDelta, Math.hypot(now.target.x - camStart.target.x, now.target.y - camStart.target.y, now.target.z - camStart.target.z));
        for (const m of instanced) {
          const isWin = !!m.geometry.attributes.supply;
          const arr = m.instanceMatrix.array;
          m.userData.items.forEach((it, idx) => {
            if (it.id < 0) return;
            const dx = Math.abs(arr[idx * 16 + 12] - it.matrix.elements[12]);
            const dz = Math.abs(arr[idx * 16 + 14] - it.matrix.elements[14]);
            if (dx + dz > 1e-4) {
              if (isWin) movedWindowIds.add(it.id);
              else movedRoofIds.add(it.id);
            }
          });
        }
      }

      // Pause and verify displacement holds across 10 frames
      closeupAPI.pause();
      closeupAPI.move(18);
      await nextFrame(); await nextFrame();
      const snapshotMatrices = () => {
        const vals = [];
        for (const m of instanced) {
          if (!m.geometry.attributes.supply) continue;
          const arr = m.instanceMatrix.array;
          for (let i = 0; i < m.userData.items.length; i++) {
            vals.push(arr[i * 16 + 12], arr[i * 16 + 14]);
          }
        }
        return vals;
      };
      const pausedSnap = snapshotMatrices();
      const restSnap = [];
      for (const m of instanced) {
        if (!m.geometry.attributes.supply) continue;
        for (const it of m.userData.items) restSnap.push(it.matrix.elements[12], it.matrix.elements[14]);
      }
      const pausedDisplacement = Math.max(...pausedSnap.map((v, i) => Math.abs(v - restSnap[i])));
      let maxPauseDrift = 0;
      for (let f = 0; f < 10; f++) {
        await nextFrame();
        const cur = snapshotMatrices();
        for (let i = 0; i < cur.length; i++) maxPauseDrift = Math.max(maxPauseDrift, Math.abs(cur[i] - pausedSnap[i]));
      }

      // Open replay at exact same minute (18) and check displacement reproduces
      ui.openReplay(2, 18);
      await nextFrame(); await nextFrame();
      const replaySnap = snapshotMatrices();
      let maxReplayDiff = 0;
      for (let i = 0; i < replaySnap.length; i++) maxReplayDiff = Math.max(maxReplayDiff, Math.abs(replaySnap[i] - pausedSnap[i]));
      document.querySelector('#film .exit').click();
      await nextFrame();

      return {
        maxPosDelta,
        maxTargetDelta,
        movedWindowFacilities: movedWindowIds.size,
        movedStructureFacilities: movedRoofIds.size,
        pausedDisplacement,
        maxPauseDrift,
        maxReplayDiff
      };
    });

    assert.equal(quakeCheck.maxPosDelta, 0, `Camera position moved during earthquake: ${quakeCheck.maxPosDelta}`);
    assert.equal(quakeCheck.maxTargetDelta, 0, `Camera rotation/target moved during earthquake: ${quakeCheck.maxTargetDelta}`);
    assert.equal(quakeCheck.movedWindowFacilities, 66, `Expected 66 building window facilities moving, got ${quakeCheck.movedWindowFacilities}`);
    assert(quakeCheck.movedStructureFacilities >= 66, 'Building roofs/structures did not move with windows');
    assert(quakeCheck.pausedDisplacement > 0.002, 'Paused earthquake displacement was zero');
    assert.equal(quakeCheck.maxPauseDrift, 0, `Paused earthquake drifted: ${quakeCheck.maxPauseDrift}`);
    assert(quakeCheck.maxReplayDiff < 1e-6, `Replay did not reproduce earthquake displacement: ${quakeCheck.maxReplayDiff}`);

    // Reset and verify zero residual displacement
    await cmd('scenario'); await cmd('clear');
    await p.waitForTimeout(200);
    const maxResetResidual = await p.evaluate(() => {
      const rootScene = closeupAPI.ui.signMeshes[0].parent;
      const instanced = rootScene.children.filter(o => o.isInstancedMesh && o.userData?.items);
      let maxErr = 0;
      for (const m of instanced) {
        const arr = m.instanceMatrix.array;
        m.userData.items.forEach((it, idx) => {
          for (let k = 0; k < 16; k++) maxErr = Math.max(maxErr, Math.abs(arr[idx * 16 + k] - Math.fround(it.matrix.elements[k])));
        });
      }
      return maxErr;
    });
    assert.equal(maxResetResidual, 0, `Reset left residual earthquake displacement: ${maxResetResidual}`);
    report.earthquake = { ...quakeCheck, maxResetResidual, pass: true };

    // 8. Progressive Flood Drainage across final recovery minutes
    await p.locator('#actions [data-cmd=scenario]').click();
    await sel('case', 1); // Flood
    await p.locator('#crewPlan').uncheck();
    await cmd('start');
    await p.locator('#film[open]').waitFor();
    await p.locator('#film .exit').click();
    await p.evaluate(() => closeupAPI.pause());

    async function sampleFlood(minute, shotName) {
      await p.evaluate(t => closeupAPI.move(t), minute);
      await p.waitForTimeout(350);
      if (shotName) await p.screenshot({ path: path.join(outDir, shotName) });
      return p.evaluate(() => ({
        level: +closeupAPI.ui.floodLevel.toFixed(4),
        volume: +(closeupAPI.ui.floodMetrics?.volume || 0).toFixed(1)
      }));
    }
    const floodPeak = await sampleFlood(30);
    const floodRecStart = await sampleFlood(123, 'v9-flood-draining.png');
    const floodMidDrain = await sampleFlood(138);
    const floodCleared = await sampleFlood(165, 'v9-flood-drained.png');
    assert(floodPeak.level >= 0.74 && floodPeak.volume > 500, `Flood peak too low: ${JSON.stringify(floodPeak)}`);
    assert(floodRecStart.level > 0.5 && floodRecStart.volume > 200, `Flood vanished too abruptly at recovery: ${JSON.stringify(floodRecStart)}`);
    assert(floodMidDrain.level > 0.08 && floodMidDrain.level < floodRecStart.level && floodMidDrain.volume < floodRecStart.volume, `Flood did not drain progressively: ${JSON.stringify(floodMidDrain)}`);
    assert.equal(floodCleared.level, 0);
    assert.equal(floodCleared.volume, 0);
    report.floodDrainage = { T30: floodPeak, T123: floodRecStart, T138: floodMidDrain, T165: floodCleared, pass: true };

    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(outDir, 'v9-audit.json'), JSON.stringify(report, null, 2));
    console.log('V9 VERIFICATION SUITE PASS', JSON.stringify(report));
  } finally {
    await browser.close();
  }
})();
