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

await cmd('settings');await sel('preset',2);await sel('meter',1);await close()
await weather(22,0)
async function bench(name){
 await p.waitForTimeout(2800);await p.evaluate(()=>gaps.length=0);await p.waitForTimeout(5000)
 console.log(name,await p.evaluate(()=>{const a=gaps.slice().sort((a,b)=>a-b);return [a.length,1000*a.length/a.reduce((s,v)=>s+v,0),a[Math.floor(.95*a.length)],document.querySelector('#fpsDisplay').textContent]}))
 await shot(name,100)
}
await bench('night')
for(let k of [4,5,3]){
 await p.locator('#actions [data-cmd=scenario]').click();await sel('case',k);await cmd('start');await p.locator('#film .exit').click()
 await p.waitForTimeout(300);await p.evaluate(()=>{closeupAPI.pause();closeupAPI.move(45);closeupAPI.ui.hour=22})
 await bench(['','','','cyclone','water','telecom'][k])
}
console.log('PASS')
}finally{await browser.close()}
})()
