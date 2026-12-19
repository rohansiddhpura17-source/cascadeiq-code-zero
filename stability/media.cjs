const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1320,height:810}}),errors=[]
p.setDefaultTimeout(30000)
p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-300));errors.push(m.text().slice(-120))}})
p.on('dialog',d=>d.accept())
const c=s=>p.locator(s).first().click(),b=s=>c('[data-ten="'+s+'"]:visible'),tab=s=>c('#ten [data-ten="'+s+'"]'),cmd=s=>c('[data-cmd="'+s+'"]'),o=(key,v)=>p.selectOption('#ten [data-opt="'+key+'"]',String(v)),shot=async k=>{await p.waitForTimeout(500);await p.screenshot({path:'../QA/'+k+'.jpg',quality:90})},download=async(k,n)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:85000}),b(k)]);await d.saveAs('../QA/'+n)},wait=ms=>p.waitForTimeout(ms)
await p.goto('http://127.0.0.1:4211/');await p.locator('#map canvas').waitFor()

await b('Library');await tab('Builder');await b('start');await p.evaluate(()=>{closeupAPI.pause();closeupAPI.move(56)})
await b('Library');await tab('Replay')
const durations=[10,30,60,90],sizes=[720,1080,1440]
await b('record');await wait(1000);await b('skip');await p.waitForSelector('#ten article')
for(let [i,j] of [[0,1],[1,0],[2,2],[3,0]]){
 let t=Date.now()
 await o('duration',i);await o('quality',j);await b('record')
 await p.waitForSelector('#ten video',{timeout:durations[i]*1000+25000})
 let r=await p.evaluate(async()=>{
 let v=document.querySelector('#ten video'),data=await (await fetch(v.src)).blob(),header=[...new Uint8Array(await data.slice(0,4).arrayBuffer())]
 v.muted=true;v.playbackRate=8;await v.play()
 await new Promise((r,f)=>{v.onended=r;v.onerror=f;setTimeout(()=>f(Error('timeout')),47000)})
 return {header,duration:v.duration,width:v.videoWidth,height:v.videoHeight,frames:v.getVideoPlaybackQuality().totalVideoFrames,bytes:data.size,minute:closeupAPI.ui.time}
 })
 console.log(JSON.stringify({requested:durations[i],elapsed:(Date.now()-t)/1000,...r}))
 assert.deepEqual(r.header,[26,69,223,163]);assert.equal(r.height,sizes[j]);assert.equal(r.minute,56);assert(Math.abs(r.duration-durations[i])<1);assert(r.frames>10)
}
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
