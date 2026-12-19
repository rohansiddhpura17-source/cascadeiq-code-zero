const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
p.setDefaultTimeout(30000)
p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-300));errors.push(m.text().slice(-120))}})
p.on('dialog',d=>d.accept())
const c=s=>p.locator(s).first().click(),b=s=>c('[data-ten="'+s+'"]:visible'),tab=s=>c('#ten [data-ten="'+s+'"]'),cmd=s=>c('[data-cmd="'+s+'"]'),o=(key,v)=>p.selectOption('#ten [data-opt="'+key+'"]',String(v)),shot=async k=>{await p.waitForTimeout(500);await p.screenshot({path:'../QA/'+k+'.jpg',quality:90})},download=async(k,n)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:85000}),b(k)]);await d.saveAs('../QA/'+n)},wait=ms=>p.waitForTimeout(ms)
await p.goto('http://127.0.0.1:4200/');await p.locator('#map canvas').waitFor()

await b('Score');await shot('Score');await tab('Builder');await b('overlap');await shot('Builder');await b('start')
await p.evaluate(()=>{closeupAPI.pause();closeupAPI.move(65)})
await b('Investigator');await b('rank');await p.waitForSelector('#ranking p');await shot('Investigator')
await tab('Model');await b('sample');await p.waitForSelector('#ten table');await shot('Model')
await tab('Reports');await download('pdf','ReviewExecutive.pdf')
await tab('Heatmaps');await o('layer',1);await b('exit');await shot('Heatmap')
await cmd('tab5');await c('[data-act="add:0"]');await c('[data-act=labPreview]');await p.selectOption('[data-field="Compare view"]','1');await shot('Divider')
await c('[data-act=labPlay]');await wait(1600);await c('[data-act=labPlay]');assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()
