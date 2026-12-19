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

const {solarDay}=await import('./solar.js')
const times=[0,3,5,6,8,12,15,17,18,19,21,23+59/60]
const inspect=async (d,h)=>{
 await p.evaluate(([date,hour])=>{let ui=window.closeupAPI.ui;ui.date=date;ui.hour=hour},[d,h])
 await p.waitForFunction(([d,h])=>{let s=window.closeupAPI.ui.celestial;return s?.date===d&&s?.hour===h},[d,h])
 const sun=await p.evaluate(()=>window.closeupAPI.ui.celestial)
 assert(!(sun.sun&&sun.moon))
 assert(sun.sun>=0&&sun.moon>=0)
 return sun.body
}
await weather(12,0)
await p.evaluate(()=>{window.dual=[];function check(){let s=window.closeupAPI.ui.celestial;if(s?.sun&&s?.moon)dual.push(s);requestAnimationFrame(check)}check()})
for(let month of [0,2,5,8,11]){
 let date=Date.UTC(2026,month,21)/86400000
 let {rise,set}=solarDay(date)
 const a=[]
 for(let h of [...times,rise-1/3600,rise,rise+1/3600,set-1/3600,set,set+1/3600])a.push(await inspect(date,h))
 assert.deepEqual(a.slice(-6),['Twilight','Twilight','Sun','Sun','Twilight','Twilight'])
 console.log(month+1,a.join(' '))
}
const d=Date.UTC(2026,11,24)/86400000,{rise,set}=solarDay(d)
await cmd('settings');await sel('preset',3);await close()
await inspect(d,rise+.26);await view(9);await shot('sunrise',4400)
await inspect(d,set-.34);await shot('sunset',3600)
await inspect(d,0);await shot('midnight',3400)
await weather(11,2);await view(4);await shot('vehicles',3900)
await weather(14,0);await view(2);await cmd('settings');await sel('preset',5);await close();await shot('maximum',4300)
await cmd('settings');await sel('preset',1);await close()
for(let i=0;i<10;i++){
 await view(i);await p.waitForTimeout(1900)
 if(i===5)for(let key of ['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']){
 await p.keyboard.down(key);await p.waitForTimeout(125);await p.keyboard.up(key)
 assert.equal(await p.evaluate(()=>window.closeupAPI.ui.walkInput),false)}
}
await cmd('env');await sel('envRate',3600);await close();await p.waitForTimeout(3200)
await cmd('full');await p.waitForFunction(()=>!!document.fullscreenElement);await cmd('full')
assert.deepEqual(await p.evaluate(()=>dual),[])
assert.deepEqual(errors,[]);console.log('Sky, views, movement, fullscreen PASS')
}finally{await browser.close()}
})()
