const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1320,height:810},deviceScaleFactor:0.72}),errors=[]
p.setDefaultTimeout(30000)
p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-300));errors.push(m.text().slice(-120))}})
p.on('dialog',d=>d.accept())
const c=s=>p.locator(s).first().click(),b=s=>c('[data-ten="'+s+'"]:visible'),tab=s=>c('#ten [data-ten="'+s+'"]'),cmd=s=>c('[data-cmd="'+s+'"]'),o=(key,v)=>p.selectOption('#ten [data-opt="'+key+'"]',String(v)),shot=async k=>{await p.waitForTimeout(500);await p.screenshot({path:'../QA/'+k+'.jpg',quality:90})},download=async(k,n)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:85000}),b(k)]);await d.saveAs('../QA/'+n)},wait=ms=>p.waitForTimeout(ms)
await p.goto('http://127.0.0.1:4211/');await p.locator('#map canvas').waitFor()

fs.mkdirSync('../QA/gallery',{recursive:true})
const snap=async(name,ms=600)=>{await wait(ms);await p.screenshot({path:'../QA/gallery/'+name+'.jpg',quality:94,timeout:60000});console.log(name)}
const climate=async(h,w,s=1)=>{await cmd('env');for(let [id,v] of [['envRate',0],['season',s],['weather',w]])await p.selectOption('#'+id,String(v));await p.locator('#hour').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},60*h);await cmd('close')}
const view=async k=>{await cmd('views');await cmd('view'+k)}
const seek=t=>p.evaluate(t=>{closeupAPI.pause();closeupAPI.move(t)},t)
const scenario=async(k,t)=>{await cmd('scenario');await p.selectOption('#case',String(k));await p.uncheck('#crewPlan');await cmd('start');await c('#film .exit');await seek(t)}
await snap('01-Dashboard',1800)
await cmd('panel');await climate(12,0);await snap('02-City',1700)
await view(4);await snap('03-Street',2600)
for(let [id,label] of [[2,'04-Hospital'],[13,'05-Emergency'],[15,'06-Power'],[1,'07-Water'],[9,'08-Telecom'],[25,'09-Residential'],[3,'10-Transit'],[17,'11-Fire'],[19,'12-Industry']]){
 await p.evaluate(id=>closeupAPI.camera('focus',closeupAPI.nodes[id]),id);await snap(label,2200)
}
await cmd('tab1');await c('#list [data-id="2"]');await snap('13-Inspection')
await cmd('tab0');await cmd('home')
for(let [h,w,s,label] of [[12,7,1,'14-Day'],[0,0,2,'15-Night'],[6.3,1,1,'16-Sunrise'],[18.5,1,2,'17-Sunset'],[13,2,3,'18-Monsoon'],[13,15,3,'19-Cyclone'],[12,13,2,'20-Heatwave'],[10,16,6,'21-Winter']]){
 await climate(h,w,s);await snap(label,1550)
}
await climate(12,1)
for(let [k,t,label] of [[1,30,'22-Flood'],[2,5,'23-Quake'],[8,55,'24-Blackout'],[0,25,'25-Backup']]){
 await scenario(k,t);if(k===0){await cmd('tab1');await c('#list [data-id="2"]')}
 await snap(label,1700)
}
await cmd('xray');await snap('26-XRay');await c('[data-act=close]');await cmd('tab0')
await b('Library');await tab('Builder');await snap('27-Builder');await b('start');await seek(38);await snap('28-Compound')
await b('Heatmaps');await o('layer',2);await b('exit');await snap('29-Heatmap')
await b('Heatmaps');await o('layer',0);await b('exit');await cmd('tab2');await snap('30-Recovery')
await cmd('tab5');await c('[data-act="add:0"]');await snap('31-Investment');await c('[data-act=labPreview]');await snap('32-Comparison');await c('[data-act=close]')
await cmd('tab0');await b('Score');await snap('33-Score');await tab('Investigator');await snap('34-Investigator')
await tab('Model');await snap('35-Model');await tab('Library');await b('save');await snap('36-Library')
await tab('Preferences');await snap('37-Accessibility')
for(let i of [1,2]){await o('language',i);await b('exit');await snap(i===1?'38-Hindi':'39-Gujarati');await b('Library');await tab('Preferences')}
await o('language',0);await b('exit');await c('#copilot');await c('[data-act="ask:0"]');await snap('40-Copilot');await c('[data-act=close]')
await cmd('scenario');await cmd('clear');await cmd('settings');await snap('41-Settings');await cmd('close')
await c('#demo .cinBtn');await snap('42-Replay');await c('#replayCenter .head button')
await cmd('demoCenter');await snap('43-Demos');await c('[data-fx=exit]')
await cmd('demo');await cmd('full');await snap('44-Fullscreen',2300);await cmd('full');await cmd('demo')
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
