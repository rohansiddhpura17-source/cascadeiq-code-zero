const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const mode=process.argv[2],p=await browser.newPage({viewport:{width:1320,height:810}}),errors=[]
p.setDefaultTimeout(90000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error'){if(!errors.length)console.error(m.text().slice(-1300));errors.push(m.text().slice(-300))}})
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
if(mode==='settings'){
 await cmd('settings')
 const ids=await p.locator('#graphics select').evaluateAll(controls=>controls.map(s=>[s.id,s.options.length]))
 assert.equal(ids.length,26)
 for(const id of [0,1,2,3,4,5,6]){
 await sel('preset',id);await sel('meter',1)
 await close();await p.waitForTimeout(4500)
 console.log(id,await p.locator('#fpsDisplay').innerText())
 assert.deepEqual(errors.slice(0,2),[])
 await cmd('settings')
 }
 for(const [id,len] of ids.slice(1)){
 for(let v=0;v<len;v++){
 await sel(id,v);assert.equal(await p.locator('#'+id).inputValue(),String(v))
 await p.waitForTimeout(130)
 }
 console.log(id,'OK')
 }
 await close();await shot('custom')
 return
}
if(mode==='disasters'){
 for(let i=0;i<9;i++){
 await p.locator('#actions [data-cmd=scenario]').click()
 await sel('case',i);await cmd('start');await p.locator('#film .exit').click()
 await p.locator('#track input').evaluate(e=>{e.value=23;e.dispatchEvent(new Event('input',{bubbles:true}))})
 await shot('scenario-'+i,2700)
 }
 for(let i=1;i<=6;i++){
 await cmd('env');await sel('season',i);await close();await p.waitForTimeout(1100)
 assert.deepEqual(errors.slice(0,2),[])
 }
 return
}
if(mode==='sky'){
 await cmd('settings');await sel('preset',3);await close()
 await weather(16.6,1);await view(9);await shot('sunset',4600)
 await weather(19.3,0);await cmd('env');await p.locator('#localDate').fill('2026-12-24');await close();await shot('moon',4500)
 await weather(9,2);await view(4);await shot('rain',4500)
 return
}
if(mode==='after'){
 await cmd('settings');await sel('preset',3);await close()
}
await weather(17.8,1);await shot('city')
await weather(12,0);await view(4);await shot('street',4100)
await view(0);await weather(21,1);await shot('night',4400)
await weather(15,3);await shot('storm',5000)
assert.deepEqual(errors.slice(0,2),[])
}finally{await browser.close()}
})()
