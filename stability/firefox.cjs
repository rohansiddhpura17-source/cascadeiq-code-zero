const pw=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{for(const name of ['firefox']){
let b
try{
 b=await pw[name].launchPersistentContext(require('fs').mkdtempSync(require('os').homedir()+'/Library/Caches/iq-tests-'),{headless:true,viewport:{width:390,height:844},hasTouch:true})
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
 p.setDefaultTimeout(45000)
 let err=[]
 p.on('pageerror',e=>{console.log(e.message.slice(0,260));err.push(e.message)})
 await p.goto('http://127.0.0.1:4212/')
 await p.waitForFunction(()=>!!window.closeupAPI?.ui.openDemos)
 const tap=key=>p.locator('[data-ten="'+key+'"]:visible').first().tap()
 console.log('launched',name);await tap('Library');await tap('Builder');await tap('start');console.log('started',name)
 await p.waitForFunction(()=>closeupAPI.get().length===2)
 await p.evaluate(()=>{closeupAPI.pause();closeupAPI.move(54)})
 await tap('Library');await tap('save');await p.reload()
 await tap('Library');assert.equal(await p.locator('[data-ten="load:0"]').count(),1)
 await tap('Preferences');await p.selectOption('[data-opt=language]','2')
 await p.waitForFunction(()=>document.documentElement.lang==='gu')
 console.log(name,b.browser().version(),await p.evaluate(()=>closeupAPI.ui.fallback?'fallback':'webgl'),err)
 assert.deepEqual(err,[]);console.log('PASS',name)
}catch(e){console.log('FAIL',name,e.stack.slice(0,1400));process.exitCode=1}finally{await b?.close()}
}})()
