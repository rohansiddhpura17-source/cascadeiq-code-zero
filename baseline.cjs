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
await p.goto('http://127.0.0.1:4201/')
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
async function sample(name){
 await p.waitForTimeout(2800)
 await p.evaluate(()=>gaps.length=0)
 await p.waitForTimeout(5000)
 const data=await p.evaluate(()=>{let q=gaps.slice().sort((a,b)=>a-b);return {frames:q.length,avg:q.reduce((s,v)=>s+v,0)/q.length,p95:q[Math.floor(.95*q.length)],meter:document.querySelector('#fpsDisplay').textContent,buffer:[document.querySelector('#map canvas').width,document.querySelector('#map canvas').height]}})
 console.log(name,JSON.stringify(data));await shot(name,50)
}
await cmd('settings');await sel('preset',2);await sel('meter',1);await close()
if(mode==='load'){
 await weather(12,0)
 for(const i of [1,2,3]){
 await p.locator('#actions [data-cmd=scenario]').click()
 await sel('case',i);await cmd('start');await p.locator('#film .exit').click()
 await p.locator('#track input').evaluate(e=>{e.value=23;e.dispatchEvent(new Event('input',{bubbles:true}))})
 await sample(['','flood','quake','storm'][i])
 }
 await cmd('settings');await sel('preset',5);await sel('meter',1);await close();await sample('maximum-storm')
 return
}
await weather(12,0);await sample('midday')
await weather(15,15);await sample('cyclone')
await weather(17.8,1);await sample('aerial')
await view(4);await sample('street')
await cmd('settings');await sel('preset',4);await sel('meter',1);await close();await view(0);await sample('cinematic')
console.log('inputs',await p.evaluate(()=>inputs))
}finally{await browser.close()}
})()
