const pw=require('playwright-core'),fs=require('fs'),launch=pw.chromium.launch
const save=data=>fs.appendFileSync('../QA/events.jsonl',JSON.stringify([process.argv[1].split('/').pop(),...data])+'\n')
pw.chromium.launch=async function(...args){
 const b=await launch.apply(this,args),origin=b.newPage
 b.newPage=async function(...args){
 const p=await origin.apply(this,args),goto=p.goto
 p.goto=(url,...a)=>goto.call(p,url.replace(/:42(?:00|01|11)\//,process.cwd().includes('/release/')?':4212/':':4211/'),...a)
 p.on('pageerror',e=>save(['error',e.message.slice(0,200)]))
 p.on('console',e=>{if(['warning','error'].includes(e.type()))save([e.type(),e.text().slice(0,200)])})
 if(!process.argv[1].includes('performance')){
 await p.exposeFunction('auditEvents',data=>save(['controls',data]))
 await p.addInitScript(()=>{
 const seen=new Set(),q='input,select,button,textarea,summary,[role=button]',out=[]
 function hit(el,op){
 let d=el.dataset,k=d.cmd||d.act||d.fx||d.ten||d.opt||d.field||el.id||(d.id!=null?'facility '+d.id:d.log!=null?'event log':d.minute!=null?'moment':d.event!=null?'replay event':d.node!=null?'path node':d.tune!=null?'climate '+d.tune:el.classList[0]||el.title||el.getAttribute('aria-label')||el.textContent.slice(0,28))
 let code=el.tagName+' '+k+'|'+op
 if(!seen.has(code)){seen.add(code);out.push(code)}
 }
 for(let k of ['click','change','input'])addEventListener(k,e=>{let el=e.target.closest?.(q);if(el){hit(el,e.isTrusted?'user':'script');if(out.length)auditEvents(out.splice(0))}},true)
 setInterval(()=>{for(let el of document.querySelectorAll(q))if(el.getClientRects().length)hit(el,'visible');if(out.length)auditEvents(out.splice(0))},400)
 })
 }
 return p
 }
 return b
}
