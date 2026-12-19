const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
p.setDefaultTimeout(30000)
p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-300));errors.push(m.text().slice(-120))}})
p.on('dialog',d=>d.accept())
const c=s=>p.locator(s).first().click(),b=s=>c('[data-ten="'+s+'"]:visible'),tab=s=>c('#ten [data-ten="'+s+'"]'),cmd=s=>c('[data-cmd="'+s+'"]'),o=(key,v)=>p.selectOption('#ten [data-opt="'+key+'"]',String(v)),shot=async k=>{await p.waitForTimeout(500);await p.screenshot({path:'../QA/'+k+'.jpg',quality:90})},download=async(k,n)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:85000}),b(k)]);await d.saveAs('../QA/'+n)},wait=ms=>p.waitForTimeout(ms)
await p.goto('http://127.0.0.1:4200/');await p.locator('#map canvas').waitFor()

await b('Library');await tab('Builder');await o('k:1',5);await p.fill('[data-opt="t:1"]','35');await p.locator('[data-opt="t:1"]').press('Tab')
await b('start');await p.evaluate(()=>{closeupAPI.pause();closeupAPI.move(53)})
await b('Library');await p.fill('#name10','Nayapur • Grid and communications');await b('save')
await download('json','Scenario.json');await p.reload();await b('Library');await shot('Library')
await b('load:0');const snapshot=()=>p.evaluate(()=>[closeupAPI.ui.time,closeupAPI.ui.sim.score,closeupAPI.ui.sim.pop])
const stored=await snapshot();console.log('Loaded',stored)
assert.equal(stored[0],53)
await b('Library');await p.setInputFiles('#file10','../QA/Scenario.json');await b('accept');await b('compare:0');await b('compare:1');await shot('SavedComparison')
await tab('Model');await b('sample');await p.waitForSelector('#ten .gridScroll table')
await tab('Reports');await download('pdf','Executive.pdf')
await tab('Replay');await o('story',1);await b('record');await wait(9000);await shot('Recording')
await p.waitForSelector('#ten video',{timeout:65000})
console.log(await p.locator('#ten article').innerText());await download('video','Replay.webm')
const video=await p.evaluate(async()=>{let v=document.querySelector('#ten video');v.muted=true;await v.play();await new Promise(r=>setTimeout(r,1200));return [v.videoWidth,v.videoHeight,v.currentTime,v.getVideoPlaybackQuality().totalVideoFrames]})
console.log(video);assert(video[2]>.25);assert.deepEqual(await snapshot(),stored)
await b('intro');await wait(5000);await shot('Intro');await p.waitForSelector('#ten article',{timeout:18000});assert.deepEqual(await snapshot(),stored)
await tab('Preferences')
for(let i of [1,2,0]){await o('language',i);await wait(350);console.log(await p.locator('nav').innerText());await shot('Lang'+i)}
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
