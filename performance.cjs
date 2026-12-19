const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const mode=process.argv[2],p=await browser.newPage({viewport:{width:1320,height:810}}),errors=[]
p.setDefaultTimeout(18000)
p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'){if(!errors.length)console.error(m.text().slice(-1300));errors.push(m.text().slice(-300))}})
await p.addInitScript(()=>{
 window.gaps=[];window.inputs=[]
 let last=0
 let draws=0
 for(let key of ['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced']){
 let orig=WebGL2RenderingContext.prototype[key];WebGL2RenderingContext.prototype[key]=function(...args){draws++;return orig.apply(this,args)}}
 function tick(t){if(draws){window.stamp=t;window.calls=draws;draws=0}if(last)gaps.push(t-last);last=t;requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 for(let k of ['pointerdown','keydown','input'])addEventListener(k,e=>{let t=e.timeStamp;requestAnimationFrame(()=>inputs.push(performance.now()-t))},true)
})
await require("./record.cjs")(p)
await p.goto('http://127.0.0.1:'+(mode==='v9'?4201:4200)+'/')
await p.locator('#map canvas').waitFor()
const cmd=x=>p.locator('[data-cmd="'+x+'"]').first().click(),sel=(x,v)=>p.locator('#'+x).selectOption(String(v))
async function shot(name,delay=2800){
 await p.waitForTimeout(delay)
 assert.deepEqual(errors.slice(0,2),[])
 await p.screenshot({path:'../QA/'+mode+'-'+name+'.png',timeout:60000})
 console.log(name,await p.locator('#fpsDisplay').allTextContents())
}
async function weather(h,w){
 await cmd('env');await sel('envRate',0);await sel('weather',w)
 await p.locator('#hour').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},h*60)
 await p.locator('dialog[open] [data-cmd=close]').first().click()
}
async function view(n){await cmd('views');await cmd('view'+n)}
const close=()=>p.locator('dialog[open] [data-cmd=close]').first().click()

const fs=require('node:fs'),snap=async(n,delay=400)=>{
 await p.waitForTimeout(delay)
 assert.deepEqual(errors.slice(0,2),[])
 return await p.screenshot({path:'../QA/'+mode+'-'+n+'.jpg',quality:89})
}
const scenario=async k=>{await cmd('scenario');await sel('case',k);await cmd('start');await p.locator('#film .exit').click()}
const seek=async t=>p.locator('#track input').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}))},t)

const metrics=async()=>p.evaluate(()=>{
 const u=closeupAPI.ui
 return {time:u.minute,profile:u.environment,chosen:u.weather,storm:u.storm,wind:u.windSamples,age:u.motionAge,pose:u.cameraPose,flood:u.floodMetrics,vertices:u.vertexMotion,frame:u.frameStats,mem:performance.memory?.usedJSHeapSize,weather:u.weather,season:u.season,flash:u.flash,thunder:u.thunder}
})
const stats={},record=async(name,wait=250)=>{
 let buffer=await snap(name,wait)
 const m=stats[name]=await metrics()
 const pix=await p.evaluate(async data=>{
 const i=new Image();i.src='data:image/jpeg;base64,'+data;await i.decode()
 const c=document.createElement('canvas');c.width=150;c.height=96
 const g=c.getContext('2d');g.drawImage(i,90,148,765,466,0,0,150,96)
 const a=g.getImageData(0,0,150,96).data
 let d=0,avg=0
 for(let j=0;j<a.length;j++){if(window.lastImage)d+=Math.abs(a[j]-window.lastImage[j]);avg+=a[j]}
 window.lastImage=a
 return {difference:d/(a.length*.75),mean:(avg/a.length-63.75)/.75}
 },buffer.toString('base64'))
 Object.assign(m,pix)
 fs.writeFileSync('../QA/'+mode+'.json',JSON.stringify(stats))
 console.log(name,m.time,pix.difference.toFixed(2),m.frame?.calls,m.profile?.particles,m.profile?.cloud?.toFixed(2))
 return m
}
const clear=async()=>{await cmd('scenario');await cmd('clear')}
const wait=ms=>p.waitForTimeout(ms)
const fx=k=>p.locator('#demoHub [data-fx="'+k+'"]').click()

await cmd('settings');await sel('preset',2);await close();await weather(12,0)
const results={}
const start=await p.evaluate(()=>performance.getEntriesByType('navigation')[0].loadEventEnd)
async function sample(name){
 await wait(1800)
 await p.evaluate(()=>{window.frameLog=[];window.inputs=[];let last=0;window.watch=setInterval(()=>{let u=closeupAPI.ui,s={...u.stats,stamp:window.stamp,calls:window.calls};if(s&&s.stamp!==last){frameLog.push([s.stamp,s.calls,s.triangles,s.textures,s.geometries,performance.memory?.usedJSHeapSize]);last=s.stamp}},5)})
 await cmd('in');await wait(1100);await cmd('out');await wait(4600)
 const val=await p.evaluate(()=>{clearInterval(watch);return {frameLog,inputs}})
 let f=val.frameLog,d=f.slice(1).map((v,i)=>v[0]-f[i][0]).sort((a,b)=>a-b),mean=a=>a.reduce((s,v)=>s+v,0)/a.length
 results[name]={fps:1000/mean(d),min:1000/d.at(-1),low:1000/mean(d.slice(Math.floor(.99*d.length))),p95:d[Math.floor(.95*d.length)],ms:mean(d),input:mean(val.inputs),calls:mean(f.map(v=>v[1])),triangles:mean(f.map(v=>v[2])),memory:f.at(-1)[5],textures:f.at(-1)[3],geometry:f.at(-1)[4]}
 await snap(name)
}
await sample('city')
await scenario(0);await seek(82)
await sample('failure')
await cmd('tab5');await p.locator('[data-act="add:0"]').click();await p.locator('[data-act=labPreview]').click()
await sample('compare')
results.load=start;results.calc=await p.evaluate(()=>{let t=performance.now();for(let i=0;i<10;i++)closeupAPI.simulate(closeupAPI.get(),180);return (performance.now()-t)/10})
console.log(JSON.stringify(results))
}finally{await browser.close()}
})()
