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
 function tick(t){if(last)gaps.push(t-last);last=t;requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 for(let k of ['pointerdown','keydown','input'])addEventListener(k,e=>{let t=e.timeStamp;requestAnimationFrame(()=>inputs.push(performance.now()-t))},true)
})
await require("./record.cjs")(p)
await p.goto('http://127.0.0.1:'+(mode==='before'?4198:4200)+'/')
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

p.setDefaultTimeout(18000)
const check=async(name,fn)=>{try{await fn();console.log('PASS',name)}catch(e){console.log('FAIL',name,e.message.slice(0,300));await snap('issue'+name,0).catch(()=>{});await p.reload();await p.locator('#map canvas').waitFor()}}
const click=s=>p.locator(s).first().click(),act=a=>click('[data-act="'+a+'"]')
const field=k=>p.locator('[data-field="'+k+'"]').first(),select=(k,v)=>field(k).selectOption(String(v))
const set=(k,v)=>field(k).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},v)
const first=i=>click('#list [data-id="'+i+'"]')
const tool=k=>click('aside [data-fx="'+k+'"]')
await check('facilities',async()=>{
 await cmd('panel');await cmd('panel')
 await cmd('tab1')
 await p.locator('aside input[type=search]').fill('Hospital')
 assert.equal(await p.locator('#list .row').count(),2)
 await p.locator('aside input[type=search]').fill('')
 await sel('filter',0);await first(2)
 for(let k of ['power','health','water','radio','internet','road','supply','sewage','emergency','waste']){
 await tool('why-'+k);assert.match(await p.locator('#causeBox').innerText(),/City Hospital/);await click('#causeBox button')
 }
 for(let k of ['construction','equipment','maintenance','power','radio','waste','water']){
 await sel('fault',k);await tool('break');await tool('fix-'+k)
 assert.equal(await p.evaluate(k=>closeupAPI.ui.sim.data[2].limits[k],k),0)
 }
 await cmd('select');await cmd('tab0')
})
await check('shortcuts',async()=>{
 await cmd('tab1');await first(2)
 for(let k of ['normal','deps','impact','repair']){
 await tool(k);await fx('toggle');await fx('next')
 assert(await p.locator('.lesson').isVisible())
 await fx('exit')
 }
 await tool('play');await sel('ordering',1);await sel('op',0);await fx('begin')
 await fx('voice');await fx('voice');await fx('library');await fx('exit')
 await tool('replay');await click('#film .exit')
 await cmd('fail');await click('#film .exit');await cmd('restore');await clear()
})
await check('investment',async()=>{
 await cmd('tab5');await set('Budget',50)
 for(let j=0;j<8;j++){
 await select('Facility',[2,2,1,4,12,15,0,15][j])
 await set('Price '+j,2)
 await act('add:'+j);assert.equal(await p.evaluate(()=>closeupAPI.ui.portfolio.at(-1).price),2)
 await act('remove:0')
 }
 await field('Inspect graph').press('ArrowRight')
 await act('close')
})
await check('recovery',async()=>{
 await scenario(0);await seek(2);await cmd('tab2');await cmd('strategyLab')
 await p.locator('.matrix').waitFor()
 await click('#decision details:not(.fxCause) summary')
 for(let k of ['Funding',...Array.from({length:5},(_,i)=>'Limit '+i),...Array.from({length:8},(_,i)=>'Weight '+i)]){
 let v=+await field(k).inputValue()+1
 await set(k,v);await p.locator('.matrix').waitFor();assert.equal(+await field(k).inputValue(),v)
 }
 for(let k of ['Objective','Strategy','Chart'])for(let j=0;j<await field(k).locator('option').count();j++)await select(k,j)
 for(let j=0;j<5;j++)await act('plan:'+j)
 await act('close');await clear()
})
await check('forecast',async()=>{
 await cmd('tab4')
 for(let j of [5,15,30,60,120,180])await act('h:'+j)
 await set('Horizon',45)
 for(let i of [0,1,2])await select('Outlook',i)
 await act('close');await click('#copilot');await act('ask:0');await act('clearChat');await p.keyboard.press('Escape')
})
await check('playback',async()=>{
 await scenario(4);await seek(15)
 await click('[data-log]');await click('#film .rate');await click('#film .restart');await click('#film .follow')
 await click('#film [data-minute]');await click('#film [data-node]')
 await click('#film .center');await click('#replayCenter .head button')
 await click('#film .exit');await clear()
})
await check('navigation',async()=>{
 await click('.pin:visible');await cmd('select');await cmd('home')
 await cmd('env');await p.locator('#localDate').fill('2026-06-14');await close()
 await cmd('intelligence');await wait(800);await act('exit')
})
await check('direct',async()=>{
 await cmd('tab1')
 await p.evaluate(()=>{
 for(let i=0;i<73;i++){
 document.querySelector('#list [data-id="'+i+'"]').click()
 if(closeupAPI.ui.sel!==i)throw Error('selection')
 document.querySelector('[data-cmd="back"]').click()
 }
 })
})
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
