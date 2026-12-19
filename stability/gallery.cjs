const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({channel:'chrome'})
try{let p=await b.newPage();await p.goto(require('url').pathToFileURL(require('path').resolve('../QA/Comparison.html')).href)
assert.equal(await p.locator('option').count(),44)
for(let i=0;i<44;i++){
 await p.locator('#next').click()
 await p.evaluate(()=>Promise.all(Array.from(document.images,im=>im.decode())))
 assert(await p.evaluate(()=>document.images[0].naturalWidth===document.images[1].naturalWidth&&document.images[0].naturalWidth>500))
}
console.log('PASS 44 paired scenes')
}finally{await b.close()}})()
