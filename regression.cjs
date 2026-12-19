const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const mode=process.argv[2],p=await browser.newPage({viewport:{width:1320,height:810}}),errors=[]
p.setDefaultTimeout(16000)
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
const signs=await p.evaluate(()=>closeupAPI.ui.signAudit)
assert.equal(signs.filter(s=>s.text==='EMERGENCY').length,3)
for(let s of signs){
 assert(s.padX>0&&s.padY>0&&Math.abs(s.height-s.width*s.h/s.w)<=.501)
 if(s.text==='EMERGENCY'){assert(s.width===2048);assert(s.y-s.h/2>.755)}
}
console.log('Sign audit',JSON.stringify(signs))
const click=s=>p.locator(s).first().click()
for(let k=0;k<9;k++){
 await cmd('scenario');await sel('case',k);await cmd('start');await p.locator('#film[open]').waitFor()
 for(let duration of [30,60,90,180]){
 await p.locator('#film .duration').selectOption(String(duration))
 const data=await p.evaluate(([k,d])=>{
 const {ui,simulate,get,storyboard}=closeupAPI
 const board=storyboard(get(),d),q=s=>document.querySelector('#film '+s)
 if(get()[0].k!==k||+q('.duration').value!==d)throw Error('scenario')
 if(+document.querySelector('#film').dataset.origin!==get()[0].center)throw Error('origin')
 const range=q('input')
 for(let t of [0,24,45,130,180,5]){
 range.value=t;range.dispatchEvent(new Event('input',{bubbles:true}))
 const ref=simulate(get(),t)
 if(ui.replay.pop!==ref.pop||ui.replay.score!==ref.score||ui.replay.data.some((n,i)=>n.state!==ref.data[i].state))throw Error('timeline')
 }
 return [k,d,board.shots.length,board.events.length,ui.replay.pop]
 },[k,duration])
 console.log('Tour',JSON.stringify(data))
 }
 await click('#film .exit')
}
await cmd('scenario');await cmd('clear')
await click('#demo .cinBtn')
await p.locator('#category').selectOption({label:'Hospital'})
assert.equal(await p.locator('#target option').count(),3)
await sel('record',1);await click('#replayCenter .launch')
await click('#film .all')
await click('#film .events button')
await click('#film .restart');await click('#film .accent')
await click('#film .rate');await click('#film .single');await click('#film .cascade')
await click('#film .presenter');await click('#film .presenter')
await click('#film .reset');await click('#film .exit')
await p.setViewportSize({width:1091,height:720})
await cmd('tab2');await cmd('compare');await p.waitForTimeout(1400)
assert(await p.evaluate(()=>closeupAPI.ui.compare))
await shot('split',450)
await cmd('compare')
await cmd('home');await p.mouse.move(380,340);await p.mouse.down();await p.mouse.move(220,290,{steps:5});await p.mouse.up()
for(let i=0;i<4;i++){await cmd('in');await cmd('out')}
await cmd('home')
const phone=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true})
phone.on('pageerror',e=>errors.push(e.message))
await phone.goto(p.url())
await phone.locator('#map canvas').waitFor()
await phone.locator('[data-cmd=settings]').first().tap()
await phone.locator('#res').selectOption('1')
await phone.locator('dialog[open] [data-cmd=close]').first().tap()
await phone.waitForTimeout(900)
console.log('Retina',await phone.evaluate(()=>{let c=document.querySelector('#map canvas');return [devicePixelRatio,c.clientWidth,c.clientHeight,c.width,c.height]}))
await phone.locator('#demo .cinBtn').tap()
await phone.locator('#target').selectOption('2')
await phone.locator('.launch').tap()
await phone.waitForTimeout(2400)
assert(await phone.evaluate(()=>{const f=document.querySelector('#film');return f.scrollWidth<=f.clientWidth+1&&f.querySelector('.exit').getBoundingClientRect().right<=innerWidth}))
await phone.screenshot({path:'../QA/mobile.png'})
await phone.locator('#film .exit').tap()
await phone.waitForTimeout(600)
assert(await phone.evaluate(()=>{const c=document.querySelector('#map canvas');return Math.abs(c.clientWidth*2-c.width)<=1}))
await phone.close()
const fallback=await browser.newPage()
await fallback.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:orig.call(this,k,...a)}})
await fallback.goto(p.url())
assert.equal(await fallback.locator('#map [data-id]').count(),73)
await fallback.locator('#map [data-id="15"]').click()
await fallback.locator('#demo .cinBtn').click()
assert.equal(await fallback.locator('#facility').inputValue(),'15')
await fallback.close()
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
