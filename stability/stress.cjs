const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1320,height:810}}),errors=[]
p.setDefaultTimeout(30000)
p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-300));errors.push(m.text().slice(-120))}})
p.on('dialog',d=>d.accept())
const c=s=>p.locator(s).first().click(),b=s=>c('[data-ten="'+s+'"]:visible'),tab=s=>c('#ten [data-ten="'+s+'"]'),cmd=s=>c('[data-cmd="'+s+'"]'),o=(key,v)=>p.selectOption('#ten [data-opt="'+key+'"]',String(v)),shot=async k=>{await p.waitForTimeout(500);await p.screenshot({path:'../QA/'+k+'.jpg',quality:90})},download=async(k,n)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:85000}),b(k)]);await d.saveAs('../QA/'+n)},wait=ms=>p.waitForTimeout(ms)
await p.goto('http://127.0.0.1:4211/');await p.locator('#map canvas').waitFor()

await wait(1500)
const data=await p.evaluate(async()=>{
 const $=s=>document.querySelector(s),cmd=k=>$('[data-cmd="'+k+'"]').click(),hit=(s,v)=>{let e=$(s);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},frame=()=>new Promise(requestAnimationFrame),check=(v,k)=>{if(!v)throw Error(k)}
 let api=closeupAPI,u=api.ui
 const snap=()=>[document.querySelectorAll('#map canvas,#film .world canvas,#demoHub .world canvas').length,document.querySelectorAll('*').length,performance.memory.usedJSHeapSize,{...u.stats}]
 let log=[snap()]
 for(let i=0;i<100;i++){
 cmd('tab1');$('#list [data-id="'+i%73+'"]').click();check(u.sel===i%73,'selection '+i)
 cmd('home');cmd('tab0');check(u.sel===null,'navigation')
 cmd('restart');check(u.time===0,'restart')
 cmd('play');check(api.isPlaying(),'resume');cmd('play');check(!api.isPlaying(),'pause')
 let e=$('#track input');e.value=(i*13)%181;e.dispatchEvent(new Event('input',{bubbles:true}));check(u.time===+e.value,'scrub')
 if(i%5===0)await frame()
 }
 log.push(snap())
 cmd('env')
 for(let s=1;s<=6;s++)for(let i=0;i<19;i++){
 hit('#season',s);hit('#weather',i);await frame()
 check(u.weather===i&&u.season===s,'weather')
 }
 cmd('close')
 cmd('settings')
 for(let i=0;i<50;i++){hit('#bloom',i%2);await frame();check(u.gfx.bloom===i%2,'setting')}
 cmd('close')
 log.push(snap());cmd('tab2')
 for(let i=0;i<50;i++){
 cmd('compare');await frame();check(u.compare,'comparison')
 cmd('compare');await frame();check(!u.compare,'return')
 }
 log.push(snap())
 for(let i=0;i<73;i++){
 $('#demo .cinBtn').click();hit('#target',i);$('#replayCenter .launch').click()
 check($('#film').open&&$('#facility').value==i,'replay '+i)
 await frame();$('#film .exit').click();await frame()
 check(!u.replay&&!$('#film').open&&$('#map canvas')&&document.querySelectorAll('#map canvas,#film .world canvas,#demoHub .world canvas').length===1,'restore '+i)
 if(i%10===0)log.push(snap())
 }
 return log
})
console.log(JSON.stringify(data))
for(let i=0;i<10;i++){
 await cmd('views');await cmd('view'+i);await wait(230)
 await p.keyboard.down('w');await p.keyboard.down('a');await wait(90);await p.keyboard.up('w');await p.keyboard.up('a')
 await p.mouse.move(420,335);await p.mouse.down();await p.mouse.move(155,180,{steps:5});await p.mouse.up()
 await p.mouse.wheel(0,i%2?2000:-2000);await cmd('home')
}
for(let i=0;i<3;i++){await cmd('full');await p.waitForFunction(()=>document.fullscreenElement!==null);await cmd('full');await p.waitForFunction(()=>!document.fullscreenElement)}
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
