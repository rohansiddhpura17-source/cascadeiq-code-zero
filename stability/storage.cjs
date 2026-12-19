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

const key='cascade.library.v2',read=()=>p.evaluate(k=>localStorage.getItem(k),key),put=v=>p.evaluate(([k,v])=>localStorage.setItem(k,v),[key,v])
await b('Library');await b('save');let saved=await read()
await put(saved+' ');await b('saveAs');assert.match(await p.textContent('#ten output'),/another tab/);assert.equal(await read(),saved+' ')
await put('broken');await p.reload();await b('Library');await b('save');assert.equal(await read(),'broken')
await put(saved);await p.reload();await b('Library')
for(let data of ['{','{}','{"scenarioName":"<script>"}',' '.repeat(500001)]){
 await p.setInputFiles('#file10',{name:'exercise.json',mimeType:'application/json',buffer:Buffer.from(data)})
 await p.waitForFunction(()=>document.querySelector('#ten output')?.textContent.includes('Import rejected'));assert.equal(await read(),saved)
}
for(let i=0;i<5;i++){
 await download('json:0','Exercise.json');await p.setInputFiles('#file10','../QA/Exercise.json');await b('accept')
 assert.equal(JSON.parse(await read()).length,2);await b('delete:1');assert.equal(JSON.parse(await read()).length,1)
}
console.log('stale, corrupt, invalid, repeated transfer passed')
await tab('Builder');await b('start');await p.evaluate(()=>{closeupAPI.pause();closeupAPI.move(35)})
await b('Library');await tab('Replay');await b('record');await wait(900);await b('skip');await p.waitForSelector('#ten article')
await o('duration',0);await b('record');await p.waitForSelector('#ten video',{timeout:55000});await download('video','Restart.webm')
let frames=await p.evaluate(async d=>{
 let v=document.createElement('video');v.src='data:video/webm;base64,'+d;v.muted=true;v.playbackRate=4;await v.play();await new Promise((r,f)=>{v.onended=r;v.onerror=f})
 return v.getVideoPlaybackQuality().totalVideoFrames
},fs.readFileSync('../QA/Restart.webm').toString('base64'))
assert(frames>0);console.log('J11 downloaded playback frames',frames)
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
