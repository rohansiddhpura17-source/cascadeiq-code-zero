const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const mode=process.argv[2],p=await browser.newPage({viewport:{width:1320,height:810}}),errors=[]
p.setDefaultTimeout(90000)
p.on('pageerror',e=>errors.push(e.stack))
p.on('console',m=>{if(m.type()==='error'){if(!errors.length)console.error(m.text().slice(-1300));errors.push(m.text().slice(-300))}})
await p.addInitScript(()=>{
 window.gaps=[];window.inputs=[]
 let last=0
 function tick(t){if(last)gaps.push(t-last);last=t;requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 for(let k of ['pointerdown','keydown','input'])addEventListener(k,e=>{let t=e.timeStamp;requestAnimationFrame(()=>inputs.push(performance.now()-t))},true)
})
await p.goto('http://127.0.0.1:'+(mode==='before'?4196:4200)+'/')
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

await weather(22,0)
const fx=k=>p.locator('[data-fx="'+k+'"]').first().click()
const state=()=>p.evaluate(()=>{const {ui,get}=closeupAPI;return JSON.stringify([ui.time,ui.hour,ui.date,ui.sel,ui.weather,ui.layers,ui.gfx,get(),ui.sim.data.map(n=>[n.services,n.storage,n.charge])])})
for(let [id,k,t] of [[1,'water',25],[4,'radio',25],[19,'waste',60],[3,'construction',12],[0,'power',12],[2,'water',12],[1,'maintenance',7],[0,'maintenance',8]]){
 await cmd("tab1")
 await p.locator('#list [data-id="'+id+'"]').click()
 await sel('fault',k);await fx('break')
 await p.evaluate(t=>closeupAPI.move(t),t)
 const values=await p.evaluate(([i,k])=>{
 let {ui}=closeupAPI,d=ui.sim.data,n=d[i]
 return [d.filter(a=>!a.lit).length,d.filter(a=>a.generator).length,n.limits[k],n.pressure,n.coverage,d.reduce((s,a)=>s+a.wasteKg,0),n.delay,n.storage,n.cap,d.filter(a=>a.transfer!=null||a.waterRoute!=null).length]
 },[id,k])
 console.log(id,k,values)
 assert(values[2]>t)
 if(k==='power')assert(values[0]>0&&values[0]<73&&values[1]>0)
 else if(k==='maintenance'&&id===0){
 assert.deepEqual(await p.evaluate(()=>closeupAPI.ui.sim.data.filter(n=>!n.lit).map(n=>n.id)),[0])
 assert.equal(values[1],0)
 }else assert.equal(values[0],0)
 if(k==='water')assert(!values[3]&&values[7]<values[8])
 if(k==='radio')assert(!values[4])
 if(k==='waste')assert(values[5]>0)
 if(k==='construction')assert(values[6]>0)
 if(k==='maintenance')assert(values[9]>0)
 await fx('inspect');await shot(k+id,1700)
 await fx('why-auto');assert((await p.locator('#causeBox').innerText()).length>100);await fx('dismiss')
 if(id===2){
 await sel('fault','radio');await fx('break')
 await p.evaluate(()=>closeupAPI.move(38))
 let n=await p.evaluate(()=>closeupAPI.ui.sim.data[2]);assert(!n.pressure&&!n.coverage&&n.lit)
 await fx('fix-water');n=await p.evaluate(()=>closeupAPI.ui.sim.data[2]);assert(n.pressure&&!n.coverage&&n.lit)
 const original=await state()
 await fx('play');await sel('service','water');await fx('begin')
 await fx('toggle');await fx('next');await fx('next');await fx('next')
 await shot('hospitalDemo',1200);await fx('prev');await fx('exit')
 assert.equal(await state(),original)
 console.log('PASS simultaneous fault, isolated restore, demo isolation')
 }
 await cmd('scenario');await cmd('clear')
}
await cmd('demoCenter')
await p.locator('#queryDemo').fill('hospital')
assert.equal(await p.locator('.choices button').count(),2)
await p.locator('#queryDemo').fill('');await sel('demoCategory','waste')
await fx('node-19');await shot('wasteHub',1500);await fx('begin')
await fx('toggle')
for(let j=0;j<4;j++)await fx('next')
await shot('wasteDemo',1700);await fx('exit')
for(let id=0;id<73;id++){
 const name=await p.evaluate(i=>{
 const {ui,nodes}=closeupAPI,q=s=>document.querySelector(s)
 const click=k=>q('#demoHub [data-fx="'+k+'"]').click()
 for(let mode=0;mode<5;mode++){
 q('[data-cmd=demoCenter]').click()
 click('node-'+i)
 q('#length').value='0';q('#lesson').value=mode;click('begin')
 if(!q('.lesson').textContent.includes(nodes[i].name))throw Error('wrong facility')
 let j=0,disrupted=false
 do{
 if(ui.replay.data[i].state)disrupted=true
 let before=q('.lesson h2').textContent
 click('next');j++
 if(before===q('.lesson h2').textContent&&q('.trackDemo div').style.width==='100%')break
 }while(j<12)
 if(j<2||disrupted!==!!mode)throw Error('demo '+[i,mode,j,disrupted])
 click('exit')
 if(ui.replay||!q('#map canvas'))throw Error('restore')
 }
 return nodes[i].name
 },id)
 console.log(id,name,'PASS all five manual demos')
}
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
