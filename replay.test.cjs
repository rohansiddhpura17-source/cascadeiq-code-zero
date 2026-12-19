const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const mode=process.argv[2],p=await browser.newPage({viewport:{width:1320,height:810}}),errors=[]
p.setDefaultTimeout(12000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error'){if(!errors.length)console.error(m.text().slice(-1300));errors.push(m.text().slice(-300))}})
await p.addInitScript(()=>{
 window.gaps=[];window.inputs=[]
 let last=0
 function tick(t){if(last)gaps.push(t-last);last=t;requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 for(let k of ['pointerdown','keydown','input'])addEventListener(k,e=>{let t=e.timeStamp;requestAnimationFrame(()=>inputs.push(performance.now()-t))},true)
})
await p.goto('http://127.0.0.1:4200/')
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

await weather(12,0)
await p.locator('#demo .cinBtn').click()
await p.locator('#replayCenter input').fill('power station')
assert.equal(await p.locator('#target option').count(),1)
await p.locator('#replayCenter .launch').click()
assert.equal(await p.locator('#facility').inputValue(),'15')
assert.match(await p.locator('#film .impact').innerText(),/Uninterrupted/)
await p.locator('#film .exit').click()
await cmd('tab1')
const results=await p.evaluate(()=>{
 const {ui,nodes,simulate,replayKit,get}=closeupAPI
 const $=s=>document.querySelector(s),click=s=>{if(!$(s))throw Error(s);$(s).click()}
 const eq=(x,y,msg)=>{if(JSON.stringify(x)!==JSON.stringify(y))throw Error(msg+' '+JSON.stringify([x,y]).slice(0,300))}
 const pose=()=>{let v=ui.captureView();return [v.position,v.target,v.scale,ui.time,ui.sel,ui.hour,ui.weather,ui.season,ui.date,ui.gfx,get()]}
 const rows=[]
 const order=[2,15,1,4,nodes.find(n=>n.type==='home').id,2,17]
 for(let i of order.concat(nodes.map(n=>n.id))){
 click('#list [data-id="'+i+'"]')
 const n=nodes[i],title=replayKit.title(i)
 eq($('#demo .cinBtn').textContent,title,n.name)
 const original=JSON.stringify(pose())
 click('#demo .cinBtn')
 eq(ui.inspect,i,'inspect')
 eq(ui.focusId,i,'focus')
 eq($('#film h1').textContent,n.name,'title')
 eq($('#film .impact').textContent.startsWith('Uninterrupted'),true,'live')
 click('#film .example');click('#film .accent')
 eq($('#film').dataset.origin,String(i),'origin')
 eq(ui.inspect,i,'target')
 eq(ui.focusId,i,'camera')
 eq($('#facility').value,String(i),'select')
 const a=replayKit.hypothetical(i)
 eq(ui.replayActions,a,'actions')
 const events=[...document.querySelectorAll('#film [data-event]')]
 eq(events.length,simulate(a,180).log.filter(e=>e.id===i).length,'events')
 eq(events.every(e=>e.textContent.includes(n.name+' · ')),true,'foreign')
 for(const t of [0,85,120,180,3]){
 const slider=$('#film input');slider.value=t;slider.dispatchEvent(new Event('input',{bubbles:true}))
 const ref=simulate(a,t)
 eq(ui.replay.data.map(d=>[d.state,d.left,d.until,d.extra,d.back]),ref.data.map(d=>[d.state,d.left,d.until,d.extra,d.back]),'snapshot')
 eq(ui.replay.pop,ref.pop,'pop')
 const path=[...document.querySelectorAll('#film [data-node]')].map(e=>+e.dataset.node)
 eq(path.at(-1),i,'chain')
 eq(path.every((id,j)=>!j||nodes[id].parents.includes(path[j-1])),true,'dependencies')
 }
 click('#film .exit')
 eq(JSON.stringify(pose()),original,'restore')
 eq(ui.replay,null,'exit')
 rows.push([i,n.name,title,events.length,'PASS'])
 click('[data-cmd=back]')
 }
 return rows
})
console.log(JSON.stringify(results))
await cmd('tab0')
await cmd('scenario');await sel('case',0);await cmd('start')
await p.locator('#film .accent').click()
for(const m of ['disaster','cascade','recovery','compare','facility']){
 await p.locator('#film .mode').selectOption(m)
 await p.waitForTimeout(200)
 await p.locator('#film .next').click()
 await p.locator('#film .prev').click()
 assert.equal(await p.locator('#film').getAttribute('data-mode'),m)
}
await sel('facility',2)
await p.locator('#film input').evaluate(e=>{e.value=25;e.dispatchEvent(new Event('input',{bubbles:true}))})
await shot('backup')
await p.locator('#film .exit').click()
await p.evaluate(()=>closeupAPI.pause())
await cmd('scenario');await cmd('clear')
await cmd('tab1')
for(let id of [2,15,1,4,25,2,17,10,13,16]){
 await p.locator('#list [data-id="'+id+'"]').first().click()
 await p.locator('#demo .cinBtn').click()
 await shot('facility-'+id,2300)
 await p.locator('#film .exit').click()
 await cmd('back')
}
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
