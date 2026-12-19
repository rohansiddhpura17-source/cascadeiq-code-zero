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
 const d=window.diag={events:[],tasks:[],render:[],gpu:{Texture:0,Buffer:0,Program:0,Framebuffer:0},workers:0,workerHigh:0}
 new PerformanceObserver(list=>d.tasks.push(...list.getEntries().map(e=>Math.round(e.duration)))).observe({type:'longtask',buffered:true})
 if(PerformanceObserver.supportedEntryTypes.includes('event'))new PerformanceObserver(list=>d.events.push(...list.getEntries().filter(e=>e.interactionId).map(e=>e.duration))).observe({type:'event',durationThreshold:16})
 const gl=WebGL2RenderingContext.prototype
 for(let k in d.gpu)for(let op of ['create','delete']){
 const f=gl[op+k];gl[op+k]=function(...a){d.gpu[k]+=op==='create'?1:-1;return f.apply(this,a)}
 }
 let drawn=false
 for(let k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
 const f=gl[k];gl[k]=function(...a){drawn=true;return f.apply(this,a)}
 }
 function frame(t){if(drawn){d.render.push(t);drawn=false}requestAnimationFrame(frame)}requestAnimationFrame(frame)
 const W=Worker;window.Worker=class extends W{constructor(...a){super(...a);d.workerHigh=Math.max(d.workerHigh,++d.workers)}terminate(){if(!this.ended)d.workers--;this.ended=true;super.terminate()}}
 d.clicks=[]
 addEventListener('click',e=>{let t=e.timeStamp,key=e.target.closest('button')?.dataset.cmd||e.target.closest('button')?.dataset.ten||'control';requestAnimationFrame(()=>d.clicks.push([key,performance.now()-t]))},true)
})
await p.goto('http://127.0.0.1:4211/');await p.locator('#map canvas').waitFor()

let usable=await p.evaluate(()=>performance.now())
await wait(2200)
await p.evaluate(()=>{closeupAPI.pause();closeupAPI.move(120)})
for(let i=0;i<3;i++){
 for(let k of ['in','out','home','tab1','tab2','tab3','tab5','tab5','tab0','settings','close'])await cmd(k)
 await b('Library');await tab('Score');await b('exit')
}
await wait(1000)
const r=await p.evaluate(()=>{
 let d=window.diag,a=d.render.slice(1).map((x,i)=>x-d.render[i]).filter(x=>x>0).sort((a,b)=>a-b),click=d.clicks.map(x=>x[1]).sort((a,b)=>a-b),q=(v,f)=>v[Math.floor(f*v.length)]||0
 return {first:d.render[0],medianFrame:q(a,.5),p95:q(a,.95),p99:q(a,.99),clickMedian:q(click,.5),clickP95:q(click,.95),clickMax:click.at(-1),clicks:d.clicks,worstEvent:Math.max(0,...d.events),blocking:d.tasks.reduce((s,x)=>s+x-50,0),tasks:d.tasks,gpu:d.gpu,workers:d.workers,peakWorkers:d.workerHigh,stats:closeupAPI.ui.stats}
})
console.log(JSON.stringify({usable,...r}))
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
