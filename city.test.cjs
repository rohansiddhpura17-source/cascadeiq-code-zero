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

await cmd('demoCenter');await shot('hub',1100)
const fx=k=>p.locator('#demoHub [data-fx="'+k+'"]').click()
await fx('city');await fx('toggle');await fx('toggle')
for(let j=0;j<44;j++){
 await p.waitForTimeout(5000)
 const s=await p.locator('.lesson').innerText()
 console.log(s.slice(0,120))
 if(j===0||j===17||j===22||j===30||s.includes('180 /'))await shot('city'+j,100)
 if(s.includes('180 /'))break
}
assert.match(await p.locator('.lesson').innerText(),/180 \/ 180/)
await fx('exit')
assert.equal(await p.evaluate(()=>closeupAPI.ui.time),0)
assert.deepEqual(errors,[]);console.log('PASS city',errors)
}finally{await browser.close()}
})()
