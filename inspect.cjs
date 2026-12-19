const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const mode=process.argv[2],p=await browser.newPage({viewport:{width:1320,height:810}}),errors=[]
p.setDefaultTimeout(90000)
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

await cmd('settings');await sel('preset',3);await close()
await weather(12,0)
await p.evaluate(()=>{window.closeupAPI.ui.sel=2});await view(4);await shot('hospital',3800)
await p.evaluate(()=>{window.closeupAPI.ui.sel=15});await view(4);await shot('cars',3900)
await view(0);await weather(12,2);await shot('rain',4600)
await cmd('env')
for(let i of [1,0,2])await sel('region',i)
for(let i=0;i<18;i++)await sel('weather',i)
for(let i of [0,1,60,600,3600])await sel('envRate',i)
await p.locator('.tuning summary').click()
for(const tune of await p.locator('[data-tune]').all()){await tune.press('Home');await tune.press('ArrowRight')}
await cmd('defaults');await cmd('now');assert.equal(await p.locator('dialog[open]').count(),0)
for(let name of ['in','out','home','sound','sound','speed','play','rewind','restart'])await p.locator('[data-cmd="'+name+'"]:visible').first().click({timeout:5000})
await p.mouse.move(490,320);await p.mouse.down();await p.mouse.move(570,340,{steps:10});await p.mouse.up();await p.mouse.wheel(0,120)
await p.keyboard.down('w');await p.waitForTimeout(200);await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
assert.equal(await p.evaluate(()=>window.closeupAPI.ui.walkInput),false)
await p.keyboard.up('w')
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
