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

const act=k=>c('[data-act="'+k+'"]'), seek=t=>p.evaluate(t=>{closeupAPI.pause();closeupAPI.move(t)},t), pick=async i=>{await cmd('tab1');await c('#list [data-id="'+i+'"]')}, snap=()=>p.evaluate(()=>[closeupAPI.ui.time,closeupAPI.ui.sim.score,closeupAPI.ui.sim.pop,JSON.stringify(closeupAPI.get())])
const compound=async()=>{await b('Library');await tab('Builder');await o('k:0',3);await o('k:1',0);await b('start');await seek(48)}
const verify=async f=>assert(await p.evaluate(f))
await pick(15);await cmd('fail');await c('#film .exit');await seek(35);await pick(2);await cmd('xray');await verify(()=>closeupAPI.ui.highlight===2);await act('close')
await pick(15);await cmd('restore');await seek(44);await verify(()=>closeupAPI.ui.sim.data[15].until<=44)
await cmd('scenario');await cmd('clear');await verify(()=>!closeupAPI.get().length);console.log('J1')
await compound();await b('Library');await tab('Heatmaps');await o('layer',1);await tab('Preferences');await o('story',1);await b('exit')
await verify(()=>closeupAPI.ui.heatLayer===1&&closeupAPI.ui.community&&closeupAPI.get().length===2&&closeupAPI.ui.sim.pop>=0);console.log('J2', (await snap()).slice(0,3))
let state=await snap();await cmd('tab4');await act('preview');await p.waitForSelector('#previewBar');await act('close');assert.deepEqual(await snap(),state);console.log('J3')
await cmd('tab5');await act('add:0');await act('labPreview');await verify(()=>!!closeupAPI.ui.preview.right&&closeupAPI.ui.portfolio.length===1);await act('close')
await b('Library');await tab('Score');assert((await p.innerText('#ten article')).length>100);await tab('Reports');await o('report',2);await download('pdf','Portfolio.pdf');await b('exit');console.log('J4')
await c('#copilot');await act('ask:0');await c('#decision article summary');let trace=await p.locator('#decision article [data-ten^="trace:"]').first().getAttribute('data-ten');await b(trace);assert.equal(await p.evaluate(()=>closeupAPI.ui.highlight),+trace.split(':')[1]);await act('close');console.log('J5')
await seek(48);await b('Library');await b('save');await p.reload();await b('Library');await b('load:0');await wait(250);assert.equal((await snap())[0],48);await b('Library');await b('replay:0');await verify(()=>closeupAPI.isPlaying());await seek(40)
await b('Library');await download('json:0','Roundtrip.json');await p.setInputFiles('#file10','../QA/Roundtrip.json');await b('accept');await b('fav:1');await b('delete:1');assert.equal(await p.locator('[data-ten^="load:"]').count(),1);await b('exit');console.log('J6')
await cmd('demo');await cmd('play');await verify(()=>!closeupAPI.isPlaying());await p.evaluate(()=>closeupAPI.camera('view',3));await cmd('play');await verify(()=>closeupAPI.isPlaying())
await cmd('full');await p.waitForFunction(()=>!!document.fullscreenElement);await cmd('full');await p.waitForFunction(()=>!document.fullscreenElement);await cmd('restart');await verify(()=>closeupAPI.ui.time===0);await cmd('demo');console.log('J7')
for(let i of [2,15,1]){await pick(i);await c('aside .cinBtn');await p.waitForSelector('#film[open]');assert.equal(await p.inputValue('#facility'),String(i));await c('#film .exit')}
console.log('J8')
await b('Library');await tab('Preferences');await o('vision',5);await o('language',1);await b('exit');await compound();await verify(()=>document.documentElement.lang==='hi'&&document.documentElement.classList.contains('contrast')&&closeupAPI.ui.time===48);await b('Library');await tab('Preferences');await o('vision',0);await o('language',0);await b('exit');console.log('J9')
await seek(1);await cmd('tab2');await cmd('strategyLab');await p.waitForSelector('.matrix')
await p.locator('#decision summary').filter({hasText:'Resource limits'}).click();let lim=p.locator('[data-field="Limit 0"]');await lim.fill('1');await lim.press('Tab');await wait(400);await p.waitForSelector('.matrix');await act('plan:4');await act('apply');await seek(180);await verify(()=>closeupAPI.ui.config.cap[0]===1&&closeupAPI.get().length>2&&closeupAPI.ui.time===180);await b('Library');await tab('Reports');await o('report',0);await download('pdf','Recovery.pdf');console.log('J12',(await snap()).slice(0,3))
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
