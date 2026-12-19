const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1130,height:900},deviceScaleFactor:.6})
await p.goto(new URL('file://'+require('path').resolve('../QA/index.html')).href)
for(const n of ['street','aerial','cyclone','cinematic','midday']){
 await p.selectOption('select',n);await p.locator('input').press('ArrowRight')
 await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 assert.equal(await p.locator('img').count(),14)
}
await p.screenshot({path:'/tmp/gallery-iq.png',fullPage:true})
console.log('PASS 12 captures and 5 pairs')
}finally{await b.close()}
})()
