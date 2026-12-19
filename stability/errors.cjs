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

await p.addInitScript(()=>{
 const W=Worker;window.Worker=class extends W{constructor(...a){if(a[0]==='worker.js')throw Error('Worker unavailable');super(...a)}}
 const set=Storage.prototype.setItem
 Storage.prototype.setItem=function(k,v){if(k==='cascade.library.v2')throw new DOMException('Full','QuotaExceededError');return set.apply(this,arguments)}
})
await p.goto('http://127.0.0.1:4211/');await p.locator('#map canvas').waitFor()

await b('Library');await b('save');assert.match(await p.locator('#ten output').textContent(),/Storage full/)
await tab('Model');await b('sample');assert.match(await p.locator('#ten output').textContent(),/Worker unavailable/)
await b('exit');await cmd('tab4');assert.match(await p.locator('#decision').innerText(),/Worker unavailable/);await c('[data-act=close]')
const supported=await p.evaluate(()=>{let gl=document.querySelector('canvas').getContext('webgl2'),x=gl.getExtension('WEBGL_lose_context');if(!x)return false;x.loseContext();setTimeout(()=>x.restoreContext(),1200);return true})
if(supported){await p.waitForFunction(()=>document.body.innerText.includes('Graphics restored'));await wait(2000);await shot('restored');assert(await p.evaluate(()=>closeupAPI.ui.stats.calls>10))}
await cmd('tab1');await c('#list [data-id="15"]');assert.equal(await p.evaluate(()=>closeupAPI.ui.sel),15)
console.log('quota worker context',supported)
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
