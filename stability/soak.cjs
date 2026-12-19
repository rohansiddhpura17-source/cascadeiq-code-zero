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

await cmd('scenario');await cmd('start');await c('#film .exit');await cmd('play')
const start=Date.now()
for(let i=0;i<=40;i++){
 await wait(Math.max(1,start+i*30000-Date.now()))
 let r=await p.evaluate(i=>{
 let a=closeupAPI,u=a.ui
 if(i%4===0){a.pause();a.move(0);a.play()}
 if(i%4===2)a.camera('focus',a.nodes[i%73])
 if(i%4===3)a.camera('home')
 return {t:u.time,stats:u.stats,ms:performance.now(),dom:document.querySelectorAll('*').length,canvas:document.querySelectorAll('#map canvas,#film .world canvas,#demoHub .world canvas').length,heap:performance.memory.usedJSHeapSize}
 },i)
 console.log(JSON.stringify(r))
 assert.equal(r.canvas,1)
}
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
