const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:960,height:680}}),errors=[]
p.on('pageerror',e=>{if(errors.length<4)console.error(e.stack);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'){if(errors.length<4)console.error(m.text().slice(0,250));errors.push(m.text())}})
p.setDefaultTimeout(90000)
await p.goto('http://127.0.0.1:4200/')
const click=s=>p.locator(s).click(),act=s=>click('[data-act="'+s+'"]'),cmd=s=>click('[data-cmd="'+s+'"]')
console.log(await p.locator('#demo').innerText())
if(process.argv.includes('controls')){
await cmd('tab5');await act('opt');await act('cancel');await act('add:0');await act('remove:0');await act('close')
const select=(name,v)=>p.locator('[data-field="'+name+'"]').selectOption(String(v))
await cmd('xray')
for(let v of [2,0,1])await select('View',v)
for(let l of ['Electricity','Water','Telecom','Transport','Healthcare','Backup','Emergency'])await act('layer:'+l)
await act('all');await act('trace');await act('pauseTrace');await act('step:1');await act('close')
await click('#copilot')
for(let lang of [0,1,2]){
 await select('Language',lang)
 for(let i of [0,1,2,3,4,5,6,7]){
 await act('ask:'+i); await p.locator('#decision [data-act="cancel"]').waitFor({state:'hidden'})
 }
}
assert.equal(await p.locator('#decision article').count(),24)
await act('close')

await cmd('tab4');await act('h:180');await select('Outlook',2);await act('preview')
await p.locator('[data-field="Future minute"]').press('Home');console.log(await p.locator('#previewBar').innerText())
await act('close')
}else if(process.argv.includes('layouts')){
for(const [width,height] of [[1360,830],[390,844]]){
 await p.setViewportSize({width,height});await p.reload()
 await p.screenshot({path:'/tmp/iq-'+width+'.png'})
 await cmd('tab5');await act('add:0');await act('labPreview')
 await p.locator('.pin:visible').first().waitFor({state:'hidden'});await p.screenshot({path:'/tmp/iq-lab-'+width+'.png'})
 await act('close')
}
}else if(process.argv.includes('incident')){
await click('#demo .cinBtn');await click('#replayCenter .launch');await click('#film .exit')
await cmd('demo');await cmd('demo')
await click('#actions [data-cmd="scenario"]');await p.locator('#crewPlan').uncheck();await cmd('start');await click('#film .exit')
const clock=p.locator('#track input')
await clock.press('Home');await clock.press('ArrowRight')
await cmd('tab4');await act('preview');await act('close');assert.equal(await clock.inputValue(),'1')
await cmd('tab2');await cmd('strategyLab');await p.locator('.matrix').waitFor()
console.log(await p.locator('.matrix').innerText())
await act('plan:4');await act('apply');await cmd('tab3')
const download=p.waitForEvent('download');await cmd('export')
const data=JSON.parse(require('fs').readFileSync(await (await download).path(),'utf8'))
console.log(Object.keys(data));assert(data.actions.length>1)
}else if(process.argv.includes('demo')){
await cmd('intelligence')
for(const stage of ['Grid outage','Trace suppliers','Preview the next','Explain hospital','Compare resource','Restoration','Test preventive','120 / 120s']){
 await p.locator('#tourBar').getByText(stage,{exact:false}).waitFor({timeout:65000})
 console.log(await p.locator('#tourBar b').innerText(),(await p.locator('#decision').innerText()).slice(0,85))
}
await p.locator('#tourBar').getByText('138477 fewer affected at original peak · T+22',{exact:false}).waitFor({timeout:45000})
assert.equal(await p.evaluate(()=>closeupAPI.ui.preview.left.pop-closeupAPI.ui.preview.right.pop),138477)
await act('replay');await act('pause');await act('next');await act('exit');assert(await p.evaluate(()=>!closeupAPI.ui.work&&closeupAPI.ui.time===0))
}else{
await cmd('tab4');await act('preview');console.log(await p.locator('#previewBar').innerText())
await act('preview');await act('close');await cmd('xray');await act('trace');await act('pauseTrace');await act('close')
await click('#copilot');await act('ask:2');console.log((await p.locator('#decision').innerText()).slice(0,460));await act('close')
await cmd('tab5');await act('opt');await act('load:0');await act('labPreview');console.log(await p.locator('#previewBar').innerText());await act('close')
await cmd('tab2');await cmd('strategyLab');await p.locator('.matrix').waitFor();console.log(await p.locator('.matrix').innerText());await act('close')
await cmd('tab3');console.log((await p.locator('aside').innerText()).slice(0,260))
await p.setViewportSize({width:390,height:844});await p.reload();await cmd('tab4');await act('preview');await act('close')
}
assert.deepEqual(errors.slice(0,4),[]);console.log('PASS')
}finally{await browser.close()}
})()
