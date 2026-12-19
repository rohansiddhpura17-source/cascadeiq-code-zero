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

let failures=[],n=0
for(let [width,height,zoom=1] of [[320,568],[360,800],[375,812],[390,844],[412,915],[768,1024],[820,1180],[1024,768],[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080],[2560,1440],[3840,2160],[844,390],[812,375],...[.8,.9,1,1.1,1.25,1.5,2].map(z=>[Math.round(1366/z),Math.round(768/z),z])]){
 await p.setViewportSize({width,height});await wait(120)
 for(let lang of [0,1,2]){
 const r=await p.evaluate(async lang=>{
 closeupAPI.ui.language(lang)
 await new Promise(requestAnimationFrame)
 let bad=[]
 for(let s of ['header','footer','nav','#actions','main','aside','#tools','#camera','#demo']){
 let a=document.querySelector(s);if(!a?.offsetWidth)continue
 let x=a.getBoundingClientRect(),cs=getComputedStyle(a)
 if(x.right>innerWidth+2||x.x< -2||x.bottom>innerHeight+2||x.y< -2||a.scrollWidth>a.clientWidth+2&&!['auto','scroll'].includes(cs.overflowX))bad.push([s,Math.round(x.x),Math.round(x.right),Math.round(x.bottom),a.scrollWidth,a.clientWidth])
 }
 return bad
 },lang)
 n++
 if(r.length)failures.push({width,height,zoom,lang,r})
 if([320,390,820,1280].includes(width)&&lang!==1)await shot('size-'+width+'-'+lang)
 }
}
console.log(JSON.stringify({n,failures}))
assert(!failures.length)
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
